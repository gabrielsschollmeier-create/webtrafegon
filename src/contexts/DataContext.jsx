import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { supabase, supabaseReady } from '../lib/supabase'
import { syncEngine } from '../lib/sync-engine'
import { mqPush, mqRemove, mqBump, mqGetAll, mqCount } from '../lib/mutation-queue'
import * as mock from '../data/mock'
import * as erpMock from '../data/erp-mock'
import {
  getTasks, saveTasks, addTaskLocal, updateTaskLocal, deleteTaskLocal,
  getDeletedTaskIds, markTaskDeleted, unmarkTaskDeleted,
  getMilestones, saveMilestones, addMilestoneLocal,
} from '../data/tasks-store'
import { SEED_KNOWLEDGE } from '../data/knowledge-seeds'

const DataContext = createContext(null)

// Mapeamento de IDs com tipo de serviço customizado — usado em loadAll e fetchClients
const CLIENT_LOGO_FALLBACK = { cacarola: '/logos/cacarola.png' }
const CLIENT_SUBTYPE_OVERRIDES = {
  agencia:         'recorrente',
  dsorrir:         'destrava_digital',
  luciana_vasco:   'destrava_digital',
  plano_ideal:     'destrava_digital',
  girassol_arq:    'destrava_digital',
  maria_elisabeth: 'destrava_digital',
  patricia_ramos:  'destrava_digital',
}

// ── Cache local para stale-while-revalidate ───────────────────
const META_CACHE_KEY = 'trafegon_meta_cache_v1'
const CACHE_TTL = 12 * 60 * 60 * 1000 // 12h

function saveMeta(data) {
  try { localStorage.setItem(META_CACHE_KEY, JSON.stringify({ ...data, _ts: Date.now() })) } catch {}
}
function loadMeta() {
  try {
    const raw = localStorage.getItem(META_CACHE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw)
    if (Date.now() - (p._ts || 0) > CACHE_TTL) return null
    return p
  } catch { return null }
}

export function DataProvider({ children }) {
  const [tasks,         setTasks]         = useState([])
  const [erpClients,    setErpClients]    = useState([])
  const [meetings,      setMeetings]      = useState([])
  const [collaborators, setCollaborators] = useState([])
  const [milestones,    setMilestones]    = useState([])
  const [monthlyStats,  setMonthlyStats]  = useState([])
  const [knowledge,     setKnowledge]     = useState([])
  const [playbooks,     setPlaybooks]     = useState([])
  const [customTypes,   setCustomTypes]   = useState([])
  const [customTypesPronto, setCustomTypesPronto] = useState(false)
  const [loading,       setLoading]       = useState(true)
  const [lastSync,      setLastSync]      = useState(null)
  const [syncing,       setSyncing]       = useState(false)
  const [pendingOps,    setPendingOps]    = useState(() => mqCount())
  // Refs estáveis — evitam closures antigas nos event listeners do syncEngine
  const fetchTasksRef     = useRef(null)
  const fetchMetaRef      = useRef(null)
  const fetchClientsRef   = useRef(null)
  const drainQueueRef     = useRef(null)
  const fetchPlaybooksRef = useRef(null)
  const fetchCustomTypesRef = useRef(null)
  const playbookSeedRef   = useRef(null)
  const nativeBcRef      = useRef(null) // BroadcastChannel nativo entre abas
  const pendingWrites    = useRef(new Map()) // id → updates pendentes (ainda não confirmados pelo Supabase)
  const fetchSchedulerRef = useRef(null) // debounce: coaliza múltiplos eventos num único fetchTasks
  const fetchLockRef     = useRef(false) // evita dois fetchTasks rodando ao mesmo tempo

  // ── Carregar dados ─────────────────────────────────────────
  const loadAll = useCallback(async () => {
    if (!supabaseReady) {
      // Fallback: localStorage primeiro, depois mock
      const lsTasks      = getTasks()
      const lsMilestones = getMilestones()
      const lsIds   = new Set(lsTasks.map(t => String(t.id)))
      const merged  = [...lsTasks, ...erpMock.tasks.filter(t => !lsIds.has(String(t.id)))]
      setTasks(merged)
      setErpClients(erpMock.erpClients)
      setMeetings(erpMock.meetings)
      setCollaborators(erpMock.collaborators)
      const lsMsIds  = new Set(lsMilestones.map(m => String(m.id)))
      const mergedMs = [...lsMilestones, ...erpMock.milestones.filter(m => !lsMsIds.has(String(m.id)))]
      setMilestones(mergedMs)
      setMonthlyStats(mock.monthlyData)
      try {
        const stored = JSON.parse(localStorage.getItem('trafegon_knowledge_v1') || '[]')
        setKnowledge(stored.length ? stored : SEED_KNOWLEDGE)
      } catch { setKnowledge(SEED_KNOWLEDGE) }
      setLoading(false)
      return
    }

    // Stale-while-revalidate: mostra dados do cache imediatamente, sem spinner
    const cache    = loadMeta()
    const lsTasks  = getTasks()
    if (lsTasks.length || cache) {
      if (lsTasks.length) {
        const lsIds     = new Set(lsTasks.map(t => String(t.id)))
        const withMock  = [...lsTasks, ...erpMock.tasks.filter(t => !lsIds.has(String(t.id)))]
        setTasks(withMock)
      }
      if (cache?.erpClients?.length)    setErpClients(cache.erpClients)
      if (cache?.meetings?.length)      setMeetings(cache.meetings)
      if (cache?.collaborators?.length) setCollaborators(cache.collaborators)
      if (cache?.milestones?.length)    setMilestones(cache.milestones)
      if (cache?.monthlyStats?.length)  setMonthlyStats(cache.monthlyStats)
      if (cache?.knowledge?.length)     setKnowledge(cache.knowledge)
      setLoading(false) // UI aparece imediatamente com dados do cache
    }

    // lsMilestones lido antes das queries (síncrono) para ser acessível na fase 2
    const lsMilestones = getMilestones()

    // ── FASE 1: dados críticos (tarefas + clientes) ─────────────
    // Desbloqueiam a UI sem esperar dados secundários
    try {
      const [
        { data: dbTasks },
        { data: dbClients },
      ] = await Promise.all([
        supabase.from('tasks').select('*').order('created_at', { ascending: false }),
        supabase.from('erp_clients').select('*'),
      ])

      // Normalizar tarefas
      const normalizedTasks = (dbTasks || []).map(t => {
        const allC = (() => {
          if (!t.comments) return []
          if (Array.isArray(t.comments)) return t.comments
          try { return JSON.parse(t.comments) } catch { return [] }
        })()
        return {
          id:               t.id,
          clientId:         t.client_id,
          title:            t.title,
          type:             t.type,
          status:           t.status,
          priority:         t.priority,
          assignee:         t.assignee,
          dueDate:          t.due_date,
          startDate:        t.start_date || null,
          createdAt:        t.created_at?.split('T')[0] || '',
          description:      t.description,
          materialLink:     t.material_link    || null,
          level:            t.level            || 'operacao',
          flag:             t.flag             || null,
          comments:         allC,
          coResponsaveis:   t.co_responsaveis  || null,
          steps:            allC.filter(c => c?._type === 'step').map(c => c.step).filter(Boolean),
          taskHistory:      allC.filter(c => c?._type === 'history'),
          recurring:        allC.find(c => c?._type === 'meta')?.recurring || null,
          createdBy:        allC.find(c => c?._type === 'meta')?.createdBy || null,
          milestoneGroupId: t.milestone_group_id || null,
          playbookId:       t.playbook_id        || null,
          completedAt:      t.completed_at       || null,
        }
      })

      // Normalizar clientes ERP
      const cachedClientsMap = Object.fromEntries((cache?.erpClients || []).map(c => [c.id, c]))
      const normalizedClients = (dbClients || []).map(c => ({
        id:           c.id,
        name:         c.name,
        color:        c.color,
        manager:      c.manager_id,
        status:       c.status,
        since:        c.since,
        monthlyValue: Number(c.monthly_value) || 0,
        niche:        c.niche,
        clientType:   CLIENT_SUBTYPE_OVERRIDES[c.id] || c.client_type || 'recorrente',
        driveUrl:     c.drive_url || cachedClientsMap[c.id]?.driveUrl || '',
        logoUrl:      c.logo_url  || cachedClientsMap[c.id]?.logoUrl  || CLIENT_LOGO_FALLBACK[c.id] || '',
        googleAdsId:  c.google_ads_id || cachedClientsMap[c.id]?.googleAdsId || '',
      }))

      // Merge erp_clients: Supabase + quaisquer IDs que só existem no mock
      const supabaseClientIds = new Set(normalizedClients.map(c => c.id))
      const mockOnlyClients   = erpMock.erpClients.filter(c => !supabaseClientIds.has(c.id))
      const mergedClients     = normalizedClients.length
        ? [...normalizedClients, ...mockOnlyClients]
        : erpMock.erpClients

      // Merge tasks: Supabase + localStorage (criados offline)
      const lsTasksCurrent         = getTasks()
      const supabaseTaskIds        = new Set(normalizedTasks.map(t => String(t.id)))
      const supabaseTaskClientIds  = new Set(normalizedTasks.map(t => t.clientId).filter(Boolean))
      const RECENT_MS = 30 * 60 * 1000
      const offlineTasks = lsTasksCurrent.filter(t => {
        if (supabaseTaskIds.has(String(t.id))) return false
        const age = t.createdAt ? Date.now() - new Date(t.createdAt).getTime() : Infinity
        if (age < RECENT_MS) return true
        return !supabaseTaskClientIds.has(t.clientId)
      })
      const mergedTasks = [...normalizedTasks, ...offlineTasks]

      setErpClients(mergedClients)
      // Inclui tasks do mock apenas para clientes que NÃO têm tasks reais no Supabase
      // (evita misturar dados demo com tasks reais que têm statuses diferentes)
      const allTaskIds          = new Set(mergedTasks.map(t => String(t.id)))
      const clientsWithRealData = new Set(mergedTasks.map(t => t.clientId).filter(Boolean))
      const deletedTaskIds      = getDeletedTaskIds()
      const mockOnlyTasks = erpMock.tasks.filter(t =>
        !allTaskIds.has(String(t.id)) && !clientsWithRealData.has(t.clientId)
        && !deletedTaskIds.has(String(t.id))
      )
      const finalTasks = [...mergedTasks, ...mockOnlyTasks]
      setTasks(finalTasks)
      saveTasks(finalTasks) // Persiste (Supabase + pendentes locais) para não perder tasks offline
      setLoading(false) // UI desbloqueada — tarefas e clientes já disponíveis

      // ── FASE 2: dados secundários em background ──────────────
      // Não bloqueia a UI — reuniões/colaboradores/marcos chegam logo depois via setState
      ;(async () => {
        try {
          const [
            { data: dbMeetings },
            { data: dbCollaborators },
            { data: dbMilestones },
            { data: dbMonthly },
            { data: dbKnowledge },
          ] = await Promise.all([
            supabase.from('meetings').select('*').order('date'),
            supabase.from('collaborators').select('*'),
            supabase.from('milestones').select('*').order('date'),
            supabase.from('monthly_stats').select('*').order('year').order('id'),
            supabase.from('ai_knowledge').select('*').eq('is_active', true).order('use_count', { ascending: false }),
          ])

          const normalizedMeetings = (dbMeetings || []).map(m => ({
            id:        m.id,
            clientId:  m.client_id,
            title:     m.title,
            date:      m.date,
            time:      m.time,
            duration:  m.duration,
            attendees: m.attendees || [],
            type:      m.type,
          }))

          const normalizedMilestones = (dbMilestones || []).map(m => ({
            id:               m.id,
            clientId:         m.client_id,
            date:             m.date,
            type:             m.type,
            title:            m.title,
            completed:        (m.description || '').startsWith('__done__'),
            description:      (m.description || '').replace(/^__done__/, '').trim(),
            milestoneGroupId: m.milestone_group_id || null,
            playbookId:       m.playbook_id        || null,
          }))

          const normalizedMonthly = (dbMonthly || []).map(m => ({
            mes:      m.mes,
            leads:    m.leads,
            fechados: m.fechados,
            receita:  Number(m.receita) || 0,
          }))

          // Merge marcos (usa lsMilestones capturado antes da fase 1)
          const supabaseMsIds       = new Set(normalizedMilestones.map(m => String(m.id)))
          const clientsWithRealMs   = new Set(normalizedMilestones.map(m => m.clientId).filter(Boolean))
          const supabaseMsClientIds = new Set(normalizedMilestones.map(m => m.clientId).filter(Boolean))
          const offlineMs  = lsMilestones.filter(m =>
            !supabaseMsIds.has(String(m.id)) && !supabaseMsClientIds.has(m.clientId)
          )
          const mockOnlyMs = erpMock.milestones.filter(m =>
            !supabaseMsIds.has(String(m.id)) && !clientsWithRealMs.has(m.clientId)
          )
          const mergedMs = [...normalizedMilestones, ...offlineMs, ...mockOnlyMs]
            .sort((a, b) => a.date.localeCompare(b.date))

          const mockCollabMap     = Object.fromEntries(erpMock.collaborators.map(c => [c.id, c]))
          const validMockIds      = new Set(erpMock.collaborators.map(c => c.id))
          const supabaseCollabIds = new Set((dbCollaborators || []).map(c => c.id))
          const normalizedCollaborators = (dbCollaborators || [])
            .filter(c => validMockIds.has(c.id))
            .map(c => {
              const fb = mockCollabMap[c.id] || {}
              return {
                ...fb,
                id:               c.id,
                name:             fb.name            || c.name             || '',
                email:            c.email            || fb.email            || '',
                role:             fb.role            || c.role             || '',
                avatar:           fb.avatar          || c.avatar           || '',
                color:            fb.color           || c.color            || '#8890b5',
                level:            Number(c.level)    || fb.level            || 1,
                rank:             c.rank             || fb.rank             || '',
                streak:           Number(c.streak)   || fb.streak           || 0,
                tasksCompleted:   Number(c.tasks_completed  ?? c.tasksCompleted)  || fb.tasksCompleted  || 0,
                tasksThisMonth:   Number(c.tasks_this_month ?? c.tasksThisMonth)  || fb.tasksThisMonth  || 0,
                since:            fb.since           || c.since             || '2025-01-01',
                deliveriesByType: c.deliveries_by_type ?? c.deliveriesByType ?? fb.deliveriesByType ?? { lp: 0, criativo: 0, campanha: 0, copy: 0, video: 0, reuniao: 0 },
                badges:           c.badges           ?? fb.badges           ?? [],
              }
            })
          const mockOnlyCollabs = erpMock.collaborators.filter(c => !supabaseCollabIds.has(c.id))
          const mergedCollaborators = normalizedCollaborators.length
            ? [...normalizedCollaborators, ...mockOnlyCollabs]
            : erpMock.collaborators

          setMeetings(normalizedMeetings.length  ? normalizedMeetings  : erpMock.meetings)
          setCollaborators(mergedCollaborators)
          setMilestones(mergedMs)
          setMonthlyStats(normalizedMonthly.length ? normalizedMonthly : mock.monthlyData)

          let resolvedKnowledge = SEED_KNOWLEDGE
          if (dbKnowledge?.length) {
            setKnowledge(dbKnowledge)
            resolvedKnowledge = dbKnowledge
          } else {
            try {
              const stored = JSON.parse(localStorage.getItem('trafegon_knowledge_v1') || '[]')
              const k = stored.length ? stored : SEED_KNOWLEDGE
              setKnowledge(k)
              resolvedKnowledge = k
            } catch { setKnowledge(SEED_KNOWLEDGE) }
          }

          saveMeta({
            erpClients:    mergedClients,
            meetings:      normalizedMeetings.length  ? normalizedMeetings  : erpMock.meetings,
            collaborators: mergedCollaborators,
            milestones:    mergedMs,
            monthlyStats:  normalizedMonthly.length   ? normalizedMonthly   : mock.monthlyData,
            knowledge:     resolvedKnowledge,
          })
        } catch (err) {
          console.warn('[DataContext] Fase 2 falhou:', err.message)
        }
      })()

    } catch (err) {
      // Fase 1 falhou — se cache foi mostrado, apenas loga; senão fallback para mock
      console.warn('Supabase load failed, falling back to localStorage + mock:', err.message)
      if (!loadMeta() && !getTasks().length) {
        const lsTasksFallback      = getTasks()
        const lsMilestonesFallback = getMilestones()
        setTasks(lsTasksFallback.length           ? lsTasksFallback      : erpMock.tasks)
        setErpClients(erpMock.erpClients)
        setMeetings(erpMock.meetings)
        setCollaborators(erpMock.collaborators)
        setMilestones(lsMilestonesFallback.length ? lsMilestonesFallback : erpMock.milestones)
        setMonthlyStats(mock.monthlyData)
        try {
          const stored = JSON.parse(localStorage.getItem('trafegon_knowledge_v1') || '[]')
          setKnowledge(stored.length ? stored : SEED_KNOWLEDGE)
        } catch { setKnowledge(SEED_KNOWLEDGE) }
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // ── fetchTasks: busca tarefas do Supabase e atualiza estado ─
  const fetchTasks = useCallback(async () => {
    if (!supabaseReady || fetchLockRef.current) return
    fetchLockRef.current = true
    try {
      const { data, error } = await supabase
        .from('tasks').select('*').order('created_at', { ascending: false })
      if (error || !data) return
      const normalized = data.map(t => {
        const allC = (() => {
          if (!t.comments) return []
          if (Array.isArray(t.comments)) return t.comments
          try { return JSON.parse(t.comments) } catch { return [] }
        })()
        return {
          id:             t.id,
          clientId:       t.client_id,
          title:          t.title,
          type:           t.type,
          status:         t.status,
          priority:       t.priority,
          assignee:       t.assignee,
          dueDate:        t.due_date,
          startDate:      t.start_date || null,
          createdAt:      t.created_at?.split('T')[0] || '',
          description:    t.description,
          materialLink:   t.material_link   || null,
          flag:           t.flag            || null,
          level:          t.level           || 'operacao',
          comments:       allC,
          coResponsaveis: t.co_responsaveis || null,
          steps:          allC.filter(c => c?._type === 'step').map(c => c.step).filter(Boolean),
          checklist:      allC.filter(c => c?._type === 'checklist_item').map(c => c.item).filter(Boolean),
          taskHistory:    allC.filter(c => c?._type === 'history'),
          recurring:        allC.find(c => c?._type === 'meta')?.recurring || null,
          createdBy:        allC.find(c => c?._type === 'meta')?.createdBy || null,
          milestoneGroupId: t.milestone_group_id || null,
          playbookId:       t.playbook_id        || null,
          completedAt:      t.completed_at       || null,
        }
      })
      // Preserva escritas otimistas que ainda não foram confirmadas pelo Supabase
      const lsMap = Object.fromEntries(getTasks().map(t => [String(t.id), t]))
      const pending = pendingWrites.current
      const supabaseIdSet = new Set(normalized.map(t => String(t.id)))
      const merged = normalized.map(t => {
        const key = String(t.id)
        const opt = pending.get(key)
        // Supabase é a fonte primária; localStorage serve de fallback para tarefas
        // concluídas antes da coluna completed_at existir no banco
        const completedAt = opt?.completedAt ?? t.completed_at ?? lsMap[key]?.completedAt ?? null
        return { ...(opt ? { ...t, ...opt } : t), ...(completedAt ? { completedAt } : {}) }
      })
      // Preserva inserts otimistas ainda não confirmados pelo Supabase:
      // - tempId numérico (insert ainda em voo)
      // - UUID recente (insert confirmado localmente mas ainda não replicou — janela de 30 min)
      const RECENT_MS_FT = 30 * 60 * 1000
      const pendingInserts = getTasks().filter(t => {
        if (supabaseIdSet.has(String(t.id))) return false
        if (typeof t.id === 'number') return true
        const age = t.createdAt ? Date.now() - new Date(t.createdAt).getTime() : Infinity
        return age < RECENT_MS_FT
      })
      const finalMerged = [...pendingInserts, ...merged]
      setTasks(finalMerged)
      saveTasks(finalMerged)
      setLastSync(new Date())
    } catch (err) {
      console.warn('[fetchTasks] falhou:', err?.message)
    } finally {
      fetchLockRef.current = false
    }
  }, [])

  // Mantém refs estáveis para uso nos listeners do syncEngine
  useEffect(() => { fetchTasksRef.current   = fetchTasks   }, [fetchTasks])

  // ── fetchClients: re-busca erp_clients do Supabase (H4) ─────
  const fetchClients = useCallback(async () => {
    if (!supabaseReady) return
    try {
      const { data: dbClients, error } = await supabase.from('erp_clients').select('*')
      if (error || !dbClients) return
      const normalized = dbClients.map(c => ({
        id:           c.id,
        name:         c.name,
        color:        c.color,
        manager:      c.manager_id,
        status:       c.status,
        since:        c.since,
        monthlyValue: Number(c.monthly_value) || 0,
        niche:        c.niche,
        clientType:   CLIENT_SUBTYPE_OVERRIDES[c.id] || c.client_type || 'recorrente',
        driveUrl:     c.drive_url  || '',
        logoUrl:      c.logo_url   || CLIENT_LOGO_FALLBACK[c.id] || '',
        googleAdsId:  c.google_ads_id || '',
      }))
      setErpClients(prev => {
        const supabaseIds = new Set(normalized.map(c => c.id))
        const mockOnly = prev.filter(c => !supabaseIds.has(c.id) && erpMock.erpClients.some(m => m.id === c.id))
        return [...normalized, ...mockOnly]
      })
    } catch (err) {
      console.warn('[fetchClients] falhou:', err?.message)
    }
  }, [])

  useEffect(() => { fetchClientsRef.current = fetchClients }, [fetchClients])

  // ── fetchMeta: re-busca meetings e milestones do Supabase (H3/H4) ──
  const fetchMeta = useCallback(async () => {
    if (!supabaseReady) return
    try {
      const [
        { data: dbMeetings,   error: mErr  },
        { data: dbMilestones, error: msErr },
      ] = await Promise.all([
        supabase.from('meetings').select('*').order('date'),
        supabase.from('milestones').select('*').order('date'),
      ])
      if (!mErr && dbMeetings) {
        setMeetings(dbMeetings.map(m => ({
          id: m.id, clientId: m.client_id, title: m.title, date: m.date,
          time: m.time, duration: m.duration, attendees: m.attendees || [], type: m.type,
        })))
      }
      if (!msErr && dbMilestones) {
        setMilestones(dbMilestones.map(m => ({
          id:               m.id,
          clientId:         m.client_id,
          date:             m.date,
          type:             m.type,
          title:            m.title,
          completed:        (m.description || '').startsWith('__done__'),
          description:      (m.description || '').replace(/^__done__/, '').trim(),
          milestoneGroupId: m.milestone_group_id || null,
          playbookId:       m.playbook_id        || null,
        })))
      }
    } catch (err) {
      console.warn('[fetchMeta] falhou:', err?.message)
    }
  }, [])

  useEffect(() => { fetchMetaRef.current = fetchMeta }, [fetchMeta])

  // ── drainQueue: reprocessa operações offline pendentes ──────
  const drainQueue = useCallback(async () => {
    if (!supabaseReady) return
    const ops = mqGetAll()
    if (ops.length === 0) return
    let changed = false
    for (const op of ops) {
      try {
        if (op._type === 'insert_task') {
          const { error } = await supabase.from('tasks').insert(op.payload)
          if (!error) { mqRemove(op._id); changed = true }
          else mqBump(op._id)
        } else if (op._type === 'update_task') {
          const { error } = await supabase.from('tasks').update(op.payload).eq('id', op._targetId)
          if (!error) { mqRemove(op._id); changed = true }
          else mqBump(op._id)
        } else if (op._type === 'delete_task') {
          const { error } = await supabase.from('tasks').delete().eq('id', op._targetId)
          if (!error) { mqRemove(op._id); changed = true }
          else mqBump(op._id)
        }
      } catch (err) { console.warn('[drainQueue] op falhou:', op._type, err?.message); mqBump(op._id) }
    }
    setPendingOps(mqCount())
    if (changed) {
      await fetchTasksRef.current?.()
      syncEngine.publish('tasks_changed')
    }
    if (mqCount() > 0) {
      setTimeout(() => drainQueueRef.current?.(), 5000)
    }
  }, [])

  useEffect(() => { drainQueueRef.current = drainQueue }, [drainQueue])

  // ── Subscriptions ─────────────────────────────────────────────
  useEffect(() => {
    loadAll()
    if (!supabaseReady) return

    // Debounce: BroadcastChannel + syncEngine + postgres_changes disparam quase ao mesmo tempo.
    // 800ms dá tempo para a replicação do Supabase chegar antes do próximo fetchTasks.
    function scheduleFetch() {
      clearTimeout(fetchSchedulerRef.current)
      fetchSchedulerRef.current = setTimeout(() => fetchTasksRef.current?.(), 800)
    }

    // BroadcastChannel nativo (mesmo browser, abas diferentes)
    let nativeBc = null
    try {
      nativeBc = new BroadcastChannel('trafegon-tasks-v1')
      nativeBc.onmessage = () => scheduleFetch()
      nativeBcRef.current = nativeBc
    } catch (err) {
      console.warn('[sync] BroadcastChannel indisponível:', err?.message)
    }

    // Supabase broadcast (cross-device)
    let userId = null
    try {
      const s = JSON.parse(localStorage.getItem('authUser_v2') || '{}')
      userId = s.id || s.email || null
    } catch {}
    syncEngine.connect(userId)

    const onTasksChanged = () => scheduleFetch()
    const onReconnected  = () => {
      scheduleFetch()
      fetchMetaRef.current?.()
      fetchClientsRef.current?.()
      drainQueueRef.current?.()
    }
    // H3: data_changed propaga marcos e reuniões em tempo real entre usuários
    let metaDebounce = null
    const onDataChanged = () => {
      clearTimeout(metaDebounce)
      metaDebounce = setTimeout(() => fetchMetaRef.current?.(), 800)
    }
    syncEngine.addEventListener('tasks_changed', onTasksChanged)
    syncEngine.addEventListener('reconnected',   onReconnected)
    syncEngine.addEventListener('data_changed',  onDataChanged)

    // postgres_changes (cross-device, backup)
    let playbookTimer = null
    let metaTimer     = null
    let clientTimer   = null
    const realtimeCh = supabase.channel('trafegon-rt-v5')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        scheduleFetch()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'playbooks' }, () => {
        clearTimeout(playbookTimer)
        playbookTimer = setTimeout(() => fetchPlaybooksRef.current?.(), 800)
      })
      // Entregável criado por qualquer pessoa aparece na hora para todo mundo,
      // sem precisar recarregar a página.
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custom_task_types' }, () => {
        fetchCustomTypesRef.current?.()
      })
      // H4: meetings e milestones também propagam em tempo real
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, () => {
        clearTimeout(metaTimer)
        metaTimer = setTimeout(() => fetchMetaRef.current?.(), 800)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'milestones' }, () => {
        clearTimeout(metaTimer)
        metaTimer = setTimeout(() => fetchMetaRef.current?.(), 800)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'erp_clients' }, () => {
        clearTimeout(clientTimer)
        clientTimer = setTimeout(() => fetchClientsRef.current?.(), 800)
      })
      .subscribe()

    // Poll de tarefas: 30s quando aba ativa
    let pollTimer = null
    function schedulePoll() {
      clearTimeout(pollTimer)
      if (document.visibilityState === 'hidden') return
      pollTimer = setTimeout(() => { fetchTasksRef.current?.(); schedulePoll() }, 30_000)
    }
    schedulePoll()

    // Poll de meta (meetings/milestones/clients): 90s — menos volátil que tarefas
    let metaPollTimer = null
    function scheduleMetaPoll() {
      clearTimeout(metaPollTimer)
      if (document.visibilityState === 'hidden') return
      metaPollTimer = setTimeout(() => {
        fetchMetaRef.current?.()
        fetchClientsRef.current?.()
        fetchPlaybooksRef.current?.()
        scheduleMetaPoll()
      }, 90_000)
    }
    scheduleMetaPoll()

    // Ao voltar para a aba: busca imediata + retoma polling + drena fila de pendentes
    const onFocus = () => {
      scheduleFetch(); schedulePoll(); scheduleMetaPoll(); fetchPlaybooksRef.current?.(); drainQueueRef.current?.()
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        scheduleFetch(); schedulePoll(); scheduleMetaPoll(); fetchPlaybooksRef.current?.(); drainQueueRef.current?.()
      } else {
        clearTimeout(pollTimer)
        clearTimeout(metaPollTimer)
      }
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      nativeBc?.close()
      clearTimeout(fetchSchedulerRef.current)
      clearTimeout(pollTimer)
      clearTimeout(metaPollTimer)
      clearTimeout(metaDebounce)
      clearTimeout(metaTimer)
      clearTimeout(clientTimer)
      syncEngine.removeEventListener('tasks_changed', onTasksChanged)
      syncEngine.removeEventListener('reconnected',   onReconnected)
      syncEngine.removeEventListener('data_changed',  onDataChanged)
      syncEngine.disconnect()
      supabase.removeChannel(realtimeCh)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [loadAll])

  // ── Helpers de notificacao ────────────────────────────────

  function getActorId() {
    try {
      const auth = JSON.parse(localStorage.getItem('authUser_v2') || '{}')
      // auth.id é o id local ('gs','adm_at'...), o mesmo usado como target_collab_id.
      // A tabela collaborators tinha e-mails/ids desatualizados e devolvia null,
      // gerando auto-notificação e remetente errado — usar auth.id direto.
      return auth.id || collaborators.find(c => c.email === auth.email)?.id || null
    } catch { return null }
  }

  async function writeNotifications(rows) {
    if (!supabaseReady || !rows.length) return
    try {
      const { error } = await supabase.from('notifications').insert(rows)
      if (error) console.warn('[notif] insert falhou:', error.message, rows)
    } catch (err) {
      console.warn('[notif] exceção:', err?.message)
    }
  }

  const STATUS_LABELS = { todo: 'A Fazer', doing: 'Em Andamento', review: 'Em Revisão', aprovado: 'Aprovado', done: 'Concluído' }

  function dispatchSaveError(msg) {
    window.dispatchEvent(new CustomEvent('trafegon:save-error', { detail: { msg } }))
  }

  // ── Mutations — ERP ───────────────────────────────────────

  async function addTask(data) {
    const tempId  = Date.now()
    // Captura criador do localStorage (sem await, sem risco)
    const creatorName = (() => { try { const u = JSON.parse(localStorage.getItem('authUser_v2') || '{}'); return u.name || u.email || null } catch { return null } })()
    // Monta comentários iniciais com meta (criador) + checklist + etapas iniciais
    const checklistEntries = (data.checklist || []).map(c => ({ _type: 'checklist_item', item: { ...c, done: false } }))
    const stepEntries   = (data.steps || []).map(s => ({ _type: 'step', step: s }))
    const metaEntry     = { _type: 'meta', createdBy: creatorName, createdAt: new Date().toISOString(), recurring: data.recurring || null }
    const initialComments = [...(Array.isArray(data.comments) ? data.comments.filter(c => !c._type) : []), ...checklistEntries, ...stepEntries, metaEntry]

    const newTask = {
      id: tempId, ...data,
      status:    data.status   || 'todo',
      priority:  data.priority || 'medium',
      level:     data.level    || 'interno',
      createdAt: new Date().toISOString(),
      comments:  initialComments,
      steps:     data.steps    || [],
      recurring: data.recurring || null,
      createdBy: creatorName,
    }
    // Otimista: aplica localmente e limpa mock tasks do mesmo cliente
    setTasks(prev => {
      const cid = data.clientId || null
      const mockIds = cid
        ? new Set(erpMock.tasks.filter(m => m.clientId === cid).map(m => String(m.id)))
        : new Set()
      const base = mockIds.size > 0 ? prev.filter(t => !mockIds.has(String(t.id))) : prev
      return [newTask, ...base]
    })
    addTaskLocal(newTask)

    if (!supabaseReady) return newTask

    // Campos obrigatórios sempre presentes
    const dbPayload = {
      client_id:   data.clientId || null,
      title:       data.title,
      type:        data.type     || 'criativo',
      status:      newTask.status,
      priority:    newTask.priority,
      assignee:    data.assignee || null,
      due_date:    data.dueDate  || null,
      description: data.description || null,
    }
    // Campos opcionais: só inclui se tiverem valor para não quebrar se a coluna não existir
    if (data.materialLink)    dbPayload.material_link      = data.materialLink
    if (data.flag)            dbPayload.flag               = data.flag
    if (data.level)           dbPayload.level              = data.level
    if (data.coResponsaveis)  dbPayload.co_responsaveis    = data.coResponsaveis
    if (data.milestoneGroupId) dbPayload.milestone_group_id = data.milestoneGroupId
    if (data.playbookId)      dbPayload.playbook_id        = data.playbookId
    if (data.startDate)       dbPayload.start_date         = data.startDate
    dbPayload.comments = initialComments

    try {
      const { data: row, error } = await supabase.from('tasks').insert(dbPayload).select().single()
      if (error) {
        mqPush({ _type: 'insert_task', payload: dbPayload })
        setPendingOps(mqCount())
        console.warn('[addTask] enfileirado para retry:', error.message)
        return { ...newTask, _saveStatus: 'queued' }
      }
      if (row) {
        const normalized = { ...newTask, id: row.id }
        setTasks(prev => prev.map(t => t.id === tempId ? normalized : t))
        updateTaskLocal(tempId, { id: row.id })

        // Proteção extra: mantém no pendingWrites por 10s para sobreviver a fetchTasks concorrentes
        pendingWrites.current.set(String(row.id), normalized)
        setTimeout(() => {
          // Só remove se não foi sobrescrito por um updateTask posterior
          const cur = pendingWrites.current.get(String(row.id))
          if (cur && cur.id === row.id && !cur._pendingUpdate) pendingWrites.current.delete(String(row.id))
        }, 10_000)

        const actorId = getActorId()
        const notifRows = []
        if (data.assignee && String(data.assignee) !== String(actorId)) {
          notifRows.push({
            target_collab_id: String(data.assignee), actor_collab_id: actorId,
            event_type: 'task_assigned', task_id: String(row.id), task_title: data.title,
            message: `Você foi atribuído à nova tarefa "${data.title}"`,
          })
        }
        for (const cId of (data.coResponsaveis || [])) {
          if (String(cId) !== String(actorId) && String(cId) !== String(data.assignee)) {
            notifRows.push({
              target_collab_id: String(cId), actor_collab_id: actorId,
              event_type: 'co_added', task_id: String(row.id), task_title: data.title,
              message: `Você foi adicionado como co-responsável em "${data.title}"`,
            })
          }
        }
        writeNotifications(notifRows)

        syncEngine.publish('tasks_changed')
        try { nativeBcRef.current?.postMessage('tasks_changed') } catch {}
        return { ...normalized, _saveStatus: 'saved' }
      }
    } catch (err) {
      mqPush({ _type: 'insert_task', payload: dbPayload })
      setPendingOps(mqCount())
      console.warn('[addTask] erro, enfileirado:', err.message)
    }
    return { ...newTask, _saveStatus: 'queued' }
  }

  async function updateTask(id, updates) {
    const key = String(id)
    const prevTask = tasks.find(t => String(t.id) === key)

    // Captura data de conclusão real ao marcar done
    if (updates.status === 'done' && prevTask?.status !== 'done') {
      updates = { ...updates, completedAt: new Date().toLocaleDateString('en-CA') }
    }

    // Otimista: aplica localmente de imediato e registra como pendente
    setTasks(prev => prev.map(t => String(t.id) === key ? { ...t, ...updates } : t))
    updateTaskLocal(id, updates)
    pendingWrites.current.set(key, { ...(pendingWrites.current.get(key) || {}), ...updates })

    if (!supabaseReady) return

    const dbUpdates = {}
    if (updates.status          !== undefined) dbUpdates.status           = updates.status
    if (updates.title           !== undefined) dbUpdates.title            = updates.title
    if (updates.type            !== undefined) dbUpdates.type             = updates.type
    if (updates.clientId        !== undefined) dbUpdates.client_id        = updates.clientId
    if (updates.assignee        !== undefined) dbUpdates.assignee         = updates.assignee
    if (updates.priority        !== undefined) dbUpdates.priority         = updates.priority
    if (updates.dueDate         !== undefined) dbUpdates.due_date         = updates.dueDate
    // Truthy, não !== undefined: se o SQL da coluna ainda não tiver sido
    // rodado, enviar start_date faria a gravação inteira falhar.
    if (updates.startDate) dbUpdates.start_date = updates.startDate
    if (updates.flag            !== undefined) dbUpdates.flag             = updates.flag
    if (updates.level           !== undefined) dbUpdates.level            = updates.level
    if (updates.comments        != null)       dbUpdates.comments         = updates.comments
    if (updates.coResponsaveis  !== undefined) dbUpdates.co_responsaveis  = updates.coResponsaveis
    if (updates.completedAt     !== undefined) dbUpdates.completed_at     = updates.completedAt

    if (!Object.keys(dbUpdates).length) { pendingWrites.current.delete(key); return }

    try {
      const { error } = await supabase.from('tasks').update(dbUpdates).eq('id', id)
      if (error) {
        mqPush({ _type: 'update_task', _targetId: id, payload: dbUpdates })
        setPendingOps(mqCount())
        console.warn('[updateTask] enfileirado:', error.message)
      } else {
        pendingWrites.current.delete(key)

        // Auto-recorrência: só dispara após Supabase confirmar o done, evitando race com fetchTasks
        if (updates.status === 'done' && prevTask?.recurring && prevTask?.status !== 'done') {
          const rec = prevTask.recurring
          const baseDate = prevTask.dueDate ? new Date(prevTask.dueDate) : new Date()
          let nextDate = new Date(baseDate)
          if (rec.type === 'daily')   nextDate.setDate(nextDate.getDate() + (rec.interval || 1))
          if (rec.type === 'weekly')  nextDate.setDate(nextDate.getDate() + 7 * (rec.interval || 1))
          if (rec.type === 'monthly') nextDate.setMonth(nextDate.getMonth() + (rec.interval || 1))
          const nextDueDateStr = nextDate.toISOString().split('T')[0]
          const nextMeta = { _type: 'meta', createdBy: prevTask.createdBy || null, createdAt: new Date().toISOString(), recurring: rec }
          const stepEntries = (prevTask.steps || []).map(s => ({ _type: 'step', step: s }))
          addTask({
            clientId: prevTask.clientId, title: prevTask.title, type: prevTask.type,
            status: 'todo', priority: prevTask.priority, assignee: prevTask.assignee,
            dueDate: nextDueDateStr, description: prevTask.description,
            materialLink: prevTask.materialLink, flag: prevTask.flag, level: prevTask.level,
            coResponsaveis: prevTask.coResponsaveis,
            comments: [...stepEntries, nextMeta],
            recurring: rec, steps: prevTask.steps || [],
          }).catch(err => console.warn('[recorrência] falhou ao criar próxima tarefa:', err?.message))
        }

        // Histórico de mudança de status (fire-and-forget)
        if (updates.status !== undefined && prevTask?.status !== updates.status) {
          const actor = (() => { try { const u = JSON.parse(localStorage.getItem('authUser_v2') || '{}'); return u.name || u.email || 'Usuário' } catch { return 'Usuário' } })()
          const histEntry = { _type: 'history', field: 'status', from: STATUS_LABELS[prevTask?.status] || prevTask?.status, to: STATUS_LABELS[updates.status] || updates.status, by: actor, at: new Date().toISOString() }
          const prevComments = Array.isArray(prevTask?.comments) ? prevTask.comments : []
          const newComments = [...prevComments, histEntry]
          supabase.from('tasks').update({ comments: newComments }).eq('id', id).catch(() => {})
          setTasks(prev => prev.map(t => String(t.id) === key ? { ...t, comments: newComments, taskHistory: [...(t.taskHistory || []), histEntry] } : t))

        }

        // Notificacoes de evento
        if (prevTask) {
          const actorId   = getActorId()
          const notifRows = []

          // Mudanca de responsavel
          if (updates.assignee !== undefined && String(updates.assignee) !== String(prevTask.assignee)) {
            if (updates.assignee && String(updates.assignee) !== String(actorId)) {
              notifRows.push({
                target_collab_id: String(updates.assignee), actor_collab_id: actorId,
                event_type: 'task_assigned', task_id: String(id), task_title: prevTask.title,
                message: `Você foi atribuído à tarefa "${prevTask.title}"`,
              })
            }
            if (prevTask.assignee && String(prevTask.assignee) !== String(updates.assignee) && String(prevTask.assignee) !== String(actorId)) {
              notifRows.push({
                target_collab_id: String(prevTask.assignee), actor_collab_id: actorId,
                event_type: 'task_unassigned', task_id: String(id), task_title: prevTask.title,
                message: `Você foi removido da tarefa "${prevTask.title}"`,
              })
            }
          }

          // Mudanca de co-responsaveis
          if (updates.coResponsaveis !== undefined) {
            const prev = new Set((prevTask.coResponsaveis || []).map(String))
            const next = new Set((updates.coResponsaveis || []).map(String))
            for (const cId of next) {
              if (!prev.has(cId) && cId !== String(actorId)) {
                notifRows.push({
                  target_collab_id: cId, actor_collab_id: actorId,
                  event_type: 'co_added', task_id: String(id), task_title: prevTask.title,
                  message: `Você foi adicionado como co-responsável em "${prevTask.title}"`,
                })
              }
            }
            for (const cId of prev) {
              if (!next.has(cId) && cId !== String(actorId)) {
                notifRows.push({
                  target_collab_id: cId, actor_collab_id: actorId,
                  event_type: 'co_removed', task_id: String(id), task_title: prevTask.title,
                  message: `Você foi removido de co-responsável em "${prevTask.title}"`,
                })
              }
            }
          }

          // Mudanca de status (card movido)
          if (updates.status !== undefined && updates.status !== prevTask.status) {
            const assignee = updates.assignee !== undefined ? updates.assignee : prevTask.assignee
            if (assignee && String(assignee) !== String(actorId)) {
              notifRows.push({
                target_collab_id: String(assignee), actor_collab_id: actorId,
                event_type: 'task_moved', task_id: String(id), task_title: prevTask.title,
                message: `"${prevTask.title}" foi movida para ${STATUS_LABELS[updates.status] || updates.status}`,
              })
            }
          }

          if (notifRows.length) writeNotifications(notifRows)
        }

        syncEngine.publish('tasks_changed')
        try { nativeBcRef.current?.postMessage('tasks_changed') } catch {}
      }
    } catch (err) {
      mqPush({ _type: 'update_task', _targetId: id, payload: dbUpdates })
      setPendingOps(mqCount())
      console.warn('[updateTask] erro, enfileirado:', err.message)
    }
  }

  async function deleteTask(id) {
    const task     = tasks.find(t => String(t.id) === String(id))
    const isMock   = erpMock.tasks.some(t => String(t.id) === String(id))

    // Otimista: some da tela e registra a lápide (impede o mock de ressuscitar)
    setTasks(prev => prev.filter(t => String(t.id) !== String(id)))
    markTaskDeleted(id)

    // Desfaz tudo e devolve a tarefa à tela — usado quando o banco recusa
    function restore(reason) {
      unmarkTaskDeleted(id)
      if (task) setTasks(prev => prev.some(t => String(t.id) === String(id)) ? prev : [...prev, task])
      console.error('[deleteTask] recusado pelo banco:', reason)
      return { ok: false, error: reason }
    }

    function finish() {
      deleteTaskLocal(id)
      if (task) {
        const actorId = getActorId()
        const targets = new Set([
          task.assignee,
          ...(task.coResponsaveis || []),
        ].filter(cId => cId && String(cId) !== String(actorId)).map(String))
        if (targets.size) {
          writeNotifications([...targets].map(cId => ({
            target_collab_id: cId, actor_collab_id: actorId,
            event_type: 'task_deleted', task_id: String(id), task_title: task.title,
            message: `A tarefa "${task.title}" foi excluída`,
          })))
        }
      }
      syncEngine.publish('tasks_changed')
      return { ok: true }
    }

    if (!supabaseReady) return finish()

    // Tarefas com id gerado localmente (Date.now(), acima do limite de integer)
    // nunca chegaram ao Supabase — a coluna tasks.id é integer. Excluir só
    // localmente, sem tentar o banco (evita o erro "out of range for type integer").
    if (Number(id) > 2147483647) return finish()

    try {
      // .select() devolve as linhas removidas — permite detectar RLS que bloqueia em silêncio
      const { data, error } = await supabase.from('tasks').delete().eq('id', id).select()
      if (error) {
        // id incompatível com o tipo da coluna = tarefa que só existe local;
        // remove localmente sem devolver à tela (não há o que apagar no banco).
        if (/out of range|invalid input syntax/i.test(error.message)) return finish()
        return restore(error.message)
      }

      // Zero linhas removidas: normal se for tarefa de mock (não existe no Supabase).
      // Em tarefa real, significa que a RLS barrou sem devolver erro.
      if (!isMock && (!data || data.length === 0)) {
        return restore('A tarefa não foi removida no banco (permissão de DELETE ausente na tabela tasks).')
      }

      return finish()
    } catch (err) {
      // Exceção = falha de rede. Mantém a exclusão otimista e enfileira para retentar.
      mqPush({ _type: 'delete_task', _targetId: id, payload: {} })
      setPendingOps(mqCount())
      deleteTaskLocal(id)
      console.warn('[deleteTask] offline, enfileirado:', err?.message)
      return { ok: true, queued: true }
    }
  }

  async function addMilestone(data) {
    const tempId = Date.now()
    const newMs = {
      id: tempId,
      completed: false,
      ...data,
      date: data.date || new Date().toLocaleDateString('en-CA'),
    }
    setMilestones(prev => [...prev, newMs].sort((a, b) => a.date.localeCompare(b.date)))
    addMilestoneLocal(newMs)
    if (!supabaseReady) return newMs
    try {
      const msInsert = {
        client_id:   data.clientId,
        date:        newMs.date,
        type:        data.type || 'revisao',
        title:       data.title,
        description: data.description || '',
      }
      if (data.milestoneGroupId) msInsert.milestone_group_id = data.milestoneGroupId
      if (data.playbookId)       msInsert.playbook_id        = data.playbookId
      const { data: row, error } = await supabase.from('milestones').insert(msInsert).select().single()
      if (error || !row) {
        setMilestones(prev => prev.filter(m => String(m.id) !== String(tempId)))
        dispatchSaveError('Marco não foi salvo. Verifique a conexão e tente novamente.')
        console.warn('[addMilestone] falhou:', error?.message)
        return null
      }
      const normalized = { ...newMs, id: row.id }
      setMilestones(prev => prev.map(m => String(m.id) === String(tempId) ? normalized : m))
      syncEngine.publish('data_changed')
      return normalized
    } catch (err) {
      setMilestones(prev => prev.filter(m => String(m.id) !== String(tempId)))
      dispatchSaveError('Marco não foi salvo (erro de conexão).')
      console.warn('[addMilestone] falhou:', err?.message)
      return null
    }
  }

  async function updateMilestone(id, updates) {
    setMilestones(prev => {
      const next = prev.map(m => String(m.id) === String(id) ? { ...m, ...updates } : m)
        .sort((a, b) => a.date.localeCompare(b.date))
      saveMilestones(next)
      return next
    })
    if (!supabaseReady) return
    try {
      const dbUpdates = {}
      if (updates.date  !== undefined) dbUpdates.date  = updates.date
      if (updates.title !== undefined) dbUpdates.title = updates.title
      if (updates.type  !== undefined) dbUpdates.type  = updates.type
      // Conclusão armazenada como prefixo '__done__' no campo description
      if (updates.completed !== undefined) {
        const current = milestones.find(m => String(m.id) === String(id))
        const cleanDesc = (current?.description || '').replace(/^__done__/, '').trim()
        dbUpdates.description = updates.completed ? `__done__${cleanDesc}` : cleanDesc
      } else if (updates.description !== undefined) {
        dbUpdates.description = updates.description
      }
      await supabase.from('milestones').update(dbUpdates).eq('id', id)
      syncEngine.publish('data_changed')
    } catch (err) {
      console.warn('[updateMilestone] falhou:', err?.message)
    }
  }

  async function addMeeting(data) {
    const tempId = Date.now()
    const newMtg = { id: tempId, ...data }
    setMeetings(prev => [...prev, newMtg].sort((a, b) => a.date.localeCompare(b.date)))
    if (!supabaseReady) return newMtg
    try {
      const { data: row, error } = await supabase.from('meetings').insert({
        client_id: data.clientId, title: data.title, date: data.date,
        time: data.time, duration: data.duration || 60,
        attendees: data.attendees || [], type: data.type || 'general',
      }).select().single()
      if (error) {
        setMeetings(prev => prev.filter(m => String(m.id) !== String(tempId)))
        dispatchSaveError('Reunião não foi salva. Verifique a conexão e tente novamente.')
        console.warn('[addMeeting] falhou:', error.message)
        return null
      }
      const normalized = { ...newMtg, id: row.id }
      setMeetings(prev => prev.map(m => String(m.id) === String(tempId) ? normalized : m))
      syncEngine.publish('data_changed')
      return normalized
    } catch (err) {
      setMeetings(prev => prev.filter(m => String(m.id) !== String(tempId)))
      dispatchSaveError('Reunião não foi salva (erro de conexão).')
      console.warn('[addMeeting] erro:', err?.message)
      return null
    }
  }

  // Tipos que o DB aceita nativamente (constraint erp_clients_client_type_check)
  const DB_SAFE_TYPES = new Set(['recorrente', 'avulso'])

  async function addErpClient(data) {
    const newClient = { id: data.id || data.name.toLowerCase().replace(/\s+/g, '_'), ...data }
    setErpClients(prev => [...prev, newClient])
    if (!supabaseReady) return newClient

    const clientType = data.clientType || 'recorrente'
    const insert = {
      id: newClient.id, name: data.name, color: data.color || '#6eda2c',
      manager_id: data.manager, status: data.status || 'active',
      since: data.since || new Date().toLocaleDateString('en-CA'),
      monthly_value: data.monthlyValue || 0, niche: data.niche,
      client_type: clientType,
    }
    if (data.driveUrl) insert.drive_url = data.driveUrl
    if (data.logoUrl)  insert.logo_url  = data.logoUrl
    if (data.googleAdsId) insert.google_ads_id = data.googleAdsId

    function rollbackClient() {
      setErpClients(prev => prev.filter(c => c.id !== newClient.id))
      dispatchSaveError('Cliente não foi salvo. Verifique a conexão e tente novamente.')
    }

    try {
      const { data: row, error } = await supabase.from('erp_clients').insert(insert).select().single()
      if (!error) return row || newClient

      // Constraint do banco ainda não foi atualizada — tenta salvar com tipo base
      if (error.code === '23514' && !DB_SAFE_TYPES.has(clientType)) {
        const fallback = clientType === 'recorrente' ? 'recorrente' : 'avulso'
        const { data: row2, error: err2 } = await supabase
          .from('erp_clients').insert({ ...insert, client_type: fallback }).select().single()
        if (!err2) {
          console.warn(`[addErpClient] tipo '${clientType}' salvo como '${fallback}' — rode a migration do Supabase para habilitar novos tipos`)
          return row2 || newClient
        }
        console.error('[addErpClient] fallback failed:', err2.message)
      } else {
        console.error('[addErpClient] error:', error.message)
      }
    } catch (err) {
      console.error('[addErpClient] exception:', err?.message)
    }
    rollbackClient()
    return null
  }

  async function updateErpClient(clientId, updates) {
    const prevClient = erpClients.find(c => c.id === clientId)
    setErpClients(prev => prev.map(c => c.id === clientId ? { ...c, ...updates } : c))
    if (!supabaseReady) return
    const dbUpdates = {}
    if (updates.name      !== undefined) dbUpdates.name       = updates.name
    if (updates.driveUrl  !== undefined) dbUpdates.drive_url  = updates.driveUrl || null
    if (updates.logoUrl   !== undefined) dbUpdates.logo_url   = updates.logoUrl  || null
    if (updates.status    !== undefined) dbUpdates.status     = updates.status
    if (updates.manager   !== undefined) dbUpdates.manager_id = updates.manager
    if (updates.color     !== undefined) dbUpdates.color      = updates.color
    if (updates.googleAdsId !== undefined) dbUpdates.google_ads_id = updates.googleAdsId || null
    if (!Object.keys(dbUpdates).length) return
    try {
      const { error } = await supabase.from('erp_clients').update(dbUpdates).eq('id', clientId)
      if (error) {
        if (prevClient) setErpClients(prev => prev.map(c => c.id === clientId ? prevClient : c))
        dispatchSaveError('Alteração do cliente não foi salva. Tente novamente.')
      }
    } catch {
      if (prevClient) setErpClients(prev => prev.map(c => c.id === clientId ? prevClient : c))
    }
  }

  async function deleteErpClient(clientId) {
    const prevClient = erpClients.find(c => c.id === clientId)
    setErpClients(prev => prev.filter(c => c.id !== clientId))
    if (!supabaseReady) return
    try {
      const { error } = await supabase.from('erp_clients').delete().eq('id', clientId)
      if (error) {
        if (prevClient) setErpClients(prev => [...prev, prevClient])
        dispatchSaveError('Cliente não foi excluído. Verifique as permissões.')
      }
    } catch {
      if (prevClient) setErpClients(prev => [...prev, prevClient])
    }
  }

  // ── Playbooks (Supabase) ──────────────────────────────────────
  function _normalizePlaybook(p) {
    return {
      id: p.id, title: p.title || '', category: p.category || 'Geral',
      description: p.description || '', steps: p.steps || [],
      milestones: p.milestones || undefined, active: p.active !== false,
      createdAt: (p.created_at || p.createdAt || '').slice(0, 10),
      updatedAt: p.updated_at || null,
    }
  }

  async function fetchPlaybooks(seedData) {
    // Guarda o seed para que o refetch do realtime mantenha o mesmo comportamento
    if (seedData) playbookSeedRef.current = seedData
    if (!supabaseReady) { if (seedData) setPlaybooks(seedData); return }
    const { data, error } = await supabase.from('playbooks').select('*').order('created_at')
    if (error) {
      console.error('[playbooks] fetch error:', error.message)
      if (seedData) setPlaybooks(seedData)
      return
    }
    // Semeia apenas os playbooks que ainda não existem no banco.
    // insert (não upsert) para nunca sobrescrever o que já está salvo.
    // Exceção: playbooks com forceUpdate:true no seed são sempre upsertados.
    const existentes  = (data || []).map(_normalizePlaybook)
    const idsNoBanco  = new Set(existentes.map(pb => pb.id))
    const faltando    = (seedData || []).filter(pb => !idsNoBanco.has(pb.id))
    const forceList   = (seedData || []).filter(pb => pb.forceUpdate && idsNoBanco.has(pb.id))

    const _mapPb = pb => ({
      id: pb.id, title: pb.title || '', category: pb.category || 'Geral',
      description: pb.description || '', steps: pb.steps || [],
      milestones: pb.milestones || null, active: pb.active !== false,
    })

    if (faltando.length > 0) {
      const { error: seedErr } = await supabase.from('playbooks').insert(faltando.map(_mapPb))
      if (seedErr) console.error('[playbooks] seed error:', seedErr.message)
    }
    if (forceList.length > 0) {
      const { error: forceErr } = await supabase.from('playbooks').upsert(forceList.map(_mapPb), { onConflict: 'id' })
      if (forceErr) console.error('[playbooks] force-upsert error:', forceErr.message)
      for (const pb of forceList) {
        const i = existentes.findIndex(e => e.id === pb.id)
        if (i >= 0) existentes[i] = _normalizePlaybook(_mapPb(pb))
      }
    }
    setPlaybooks([...existentes, ...faltando])
  }

  fetchPlaybooksRef.current = () => fetchPlaybooks(playbookSeedRef.current)

  // Grava com trava otimista: se outra pessoa alterou o playbook depois que
  // este editor foi aberto, a gravacao e recusada em vez de sobrescrever calado.
  async function savePlaybook(form) {
    const agora = new Date().toISOString()
    setPlaybooks(prev => {
      const exists = prev.find(p => p.id === form.id)
      const novo   = { ...form, updatedAt: agora }
      return exists ? prev.map(p => p.id === form.id ? novo : p) : [...prev, novo]
    })
    if (!supabaseReady) return true

    const payload = {
      id: form.id, title: form.title || '', category: form.category || 'Geral',
      description: form.description || '', steps: form.steps || [],
      milestones: form.milestones || null, active: form.active !== false,
      updated_at: agora,
    }

    // Sem token de versao (playbook novo, ou registro antigo sem updated_at):
    // nao ha de que se proteger, grava direto.
    if (!form.updatedAt) {
      const { error } = await supabase.from('playbooks').upsert(payload, { onConflict: 'id' })
      if (error) {
        console.error('[playbooks] save error:', error.message, error.code)
        alert('Erro ao salvar playbook: ' + error.message)
        return false
      }
      return true
    }

    const { data, error } = await supabase.from('playbooks')
      .update(payload).eq('id', form.id).eq('updated_at', form.updatedAt).select('id, updated_at')

    if (error) {
      console.error('[playbooks] save error:', error.message, error.code)
      alert('Erro ao salvar playbook: ' + error.message)
      return false
    }
    if (!data || data.length === 0) {
      await fetchPlaybooks(playbookSeedRef.current)
      alert(
        `Este playbook foi alterado por outra pessoa enquanto você editava.

Para não apagar o trabalho dela, suas alterações NÃO foram salvas.
A tela já foi atualizada com a versão mais recente — reabra o playbook e refaça a sua edição.`
      )
      return false
    }
    const gravado = data[0].updated_at || agora
    setPlaybooks(prev => prev.map(p => p.id === form.id ? { ...p, updatedAt: gravado } : p))
    return true
  }

  async function deletePlaybook(id) {
    setPlaybooks(prev => prev.filter(p => p.id !== id))
    if (!supabaseReady) return
    const { error } = await supabase.from('playbooks').delete().eq('id', id)
    if (error) console.error('[playbooks] delete error:', error.message)
  }

  // ── Sync manual ───────────────────────────────────────────────
  async function syncTasks() {
    if (!supabaseReady || syncing) return
    setSyncing(true)
    await drainQueueRef.current?.()   // tenta reprocessar fila offline primeiro
    await fetchTasks()                 // busca estado atual do Supabase
    setSyncing(false)
  }

  // ── registerDelivery — o coração da integração ────────────
  // Chamado automaticamente após qualquer ação do Claude
  // (Figma, Canva, Google Ads, Meta Ads, LP, copy, etc.)
  async function registerDelivery({
    clientId,
    type,         // 'lp' | 'criativo' | 'campanha' | 'copy' | 'video' | 'reuniao'
    title,
    description,
    assignee = 'GS',
    fileUrl,      // link para Figma, Canva, URL publicada, etc.
    status = 'done',
    priority = 'medium',
    tool,         // 'figma' | 'canva' | 'google_ads' | 'meta_ads' | 'netlify' etc.
  }) {
    const today = new Date().toLocaleDateString('en-CA')
    const fullDescription = [
      description,
      tool    ? `Ferramenta: ${tool}`    : null,
      fileUrl ? `Link: ${fileUrl}`       : null,
    ].filter(Boolean).join(' | ')

    const taskData = {
      clientId, type, title, assignee, status,
      priority, dueDate: today,
      description: fullDescription,
    }
    const task = await addTask(taskData)

    // Registrar também como marco na linha do tempo
    const milestoneType = { lp: 'lp', campanha: 'campanha', reuniao: 'revisao' }[type] || 'revisao'
    await addMilestone({
      clientId, date: today,
      type: milestoneType,
      title, description: fullDescription,
    })

    return task
  }

  // ── One-time fix: tecnoeletro tasks com type='reuniao' incorreto ──────────
  useEffect(() => {
    if (!supabaseReady || localStorage.getItem('fix_tecnoeletro_types_v1')) return
    async function run() {
      try {
        const { data: wrong } = await supabase
          .from('tasks').select('id, title').eq('client_id', 'tecnoeletro').eq('type', 'reuniao')
        if (!wrong?.length) { localStorage.setItem('fix_tecnoeletro_types_v1', '1'); return }
        function inferType(title) {
          const t = (title || '').toLowerCase()
          if (t.includes('criação de artes') || t.includes('criacao de artes') || t.includes('edição') || t.includes('edicao de video')) return 'criar_artes'
          if (t.includes('landing page') || t.includes('landing'))   return 'design_lp'
          if (t.includes('auditoria'))                                return 'auditoria'
          if (t.includes('traqueamento') || t.includes('rastreamento') || t.includes('pixel') || t.includes('eventos e convers')) return 'config_pixel'
          if (t.includes('dashboard') || t.includes('looker'))       return 'relatorio_perf'
          if (t.includes('google meu neg'))                          return 'atualizar_gmn'
          if (t.includes('campanha'))                                return 'criar_campanha'
          if (t.includes('organiz') || t.includes('perfil'))        return 'org_perfil'
          if (t.includes('crmbasic') || t.includes('crm'))          return 'pipeline_crm'
          return null
        }
        await Promise.all(wrong.map(async t => {
          const newType = inferType(t.title)
          if (!newType) return
          await supabase.from('tasks').update({ type: newType }).eq('id', t.id)
        }))
        localStorage.setItem('fix_tecnoeletro_types_v1', '1')
      } catch {}
    }
    run()
  }, [])

  // ── Entregáveis criados pela equipe ───────────────────────────────
  // Mesclados dentro de taskTypes para que as ~11 leituras de
  // taskTypes[task.type] espalhadas pelo app continuem resolvendo. A mescla
  // é sempre ADITIVA: nunca sobrescreve uma chave oficial nem remove nada.
  // Se a tabela ainda não existir no Supabase, falha em silêncio e o app
  // segue normal com a lista oficial.
  const fetchCustomTypes = useCallback(async () => {
    if (!supabaseReady) return
    try {
      const { data, error } = await supabase.from('custom_task_types').select('*')
      if (error || !Array.isArray(data)) {
        setCustomTypesPronto(!error)
        return
      }
      data.filter(r => r.id).forEach(r => {
        erpMock.taskTypes[r.id] = {
          label: r.label || r.id,
          icon:  r.icon  || '🏷️',
          color: r.color || '#8890b5',
          ons:   1,
          custom: true,
          pendente: r.pendente !== false,
        }
      })
      setCustomTypes(data)
      setCustomTypesPronto(true)
    } catch { /* tabela ainda não criada — segue com a lista oficial */ }
  }, [])

  useEffect(() => { fetchCustomTypesRef.current = fetchCustomTypes }, [fetchCustomTypes])
  useEffect(() => { fetchCustomTypes() }, [fetchCustomTypes])

  async function addCustomTaskType({ label, icon }) {
    const nome = String(label || '').trim()
    if (!nome) return { ok: false, erro: 'Informe um nome para o entregável.' }
    const id = 'custom_' + nome.toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40)
    if (!id || id === 'custom_') return { ok: false, erro: 'Nome inválido.' }
    if (erpMock.existeEntregavel(id)) return { ok: false, erro: 'Já existe um entregável com esse nome.' }
    if (!supabaseReady || !customTypesPronto) {
      return { ok: false, erro: 'Entregáveis customizados ainda não estão habilitados. Rode supabase/create-custom-task-types.sql no Supabase.' }
    }

    const autor = (() => {
      try { const u = JSON.parse(localStorage.getItem('authUser_v2') || '{}'); return u.name || u.email || null }
      catch { return null }
    })()
    const row = { id, label: nome, icon: icon || '🏷️', color: '#8890b5', ons: 1, pendente: true, created_by: autor }

    // Só registra localmente DEPOIS de o Supabase confirmar. Assim nunca existe
    // um entregável que só vive no navegador de quem criou — o que produziria
    // tarefas com tipo que ninguém mais reconhece.
    const { error } = await supabase.from('custom_task_types').insert(row)
    if (error) {
      return { ok: false, erro: error.code === '23505'
        ? 'Já existe um entregável com esse nome.'
        : 'Não foi possível salvar o entregável. Tente de novo.' }
    }
    erpMock.taskTypes[id] = { label: nome, icon: row.icon, color: row.color, ons: 1, custom: true, pendente: true }
    setCustomTypes(prev => [...prev, row])
    return { ok: true, id }
  }

  return (
    <DataContext.Provider value={{
      // Dados
      tasks, erpClients, meetings, collaborators, milestones,
      monthlyStats, knowledge, loading,
      // Playbooks
      playbooks, fetchPlaybooks, savePlaybook, deletePlaybook,
      customTypes, customTypesPronto, fetchCustomTypes, addCustomTaskType,
      // Sync
      lastSync, syncing, syncTasks, pendingOps,
      // Mutations ERP
      addTask, updateTask, deleteTask, addMilestone, updateMilestone, addMeeting, addErpClient, updateErpClient, deleteErpClient,
      // Integração Claude → sistema
      registerDelivery,
      // Refresh manual
      refresh: loadAll,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData deve ser usado dentro de DataProvider')
  return ctx
}
