import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { KeyRound, Plus, X, Check, Pencil, Trash2, Eye, EyeOff, Copy, ExternalLink, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'

const EMAIL_DONO = 'gabrielsschollmeier@gmail.com'
const COLS = 'id, client_id, label, url, username, notes, has_secret, created_by, created_at'
const VAZIO = { label: '', url: '', username: '', secret: '', notes: '' }

function normalizaUrl(u) {
  const v = (u || '').trim()
  if (!v) return ''
  return /^https?:\/\//i.test(v) ? v : 'https://' + v
}

async function copiar(texto, aviso) {
  try { await navigator.clipboard.writeText(texto); aviso('Copiado') }
  catch { aviso('Não foi possível copiar') }
}

export default function ClientLinks({ clientId, clientName, color = '#6eda2c', onClose }) {
  const [items, setItems]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [erro, setErro]         = useState('')
  const [aviso, setAviso]       = useState('')
  const [email, setEmail]       = useState('')
  const [form, setForm]         = useState(null)
  const [editId, setEditId]     = useState(null)
  const [saving, setSaving]     = useState(false)
  const [revelados, setRevelados] = useState({})

  const isDono = email === EMAIL_DONO

  const flash = useCallback(msg => {
    setAviso(msg)
    setTimeout(() => setAviso(''), 2000)
  }, [])

  const carregar = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from('client_links').select(COLS)
      .eq('client_id', clientId).order('created_at')
    if (error) {
      setErro(/client_links|relation|schema cache/i.test(error.message)
        ? 'A tabela de links ainda não foi criada no Supabase. Rode o arquivo supabase/create-client-links.sql.'
        : 'Erro ao carregar: ' + error.message)
      setItems([])
    } else {
      setErro('')
      setItems(data || [])
    }
    setLoading(false)
  }, [clientId])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setEmail((data?.session?.user?.email || '').toLowerCase()))
    carregar()
  }, [carregar])

  function abrirNovo() { setEditId(null); setForm({ ...VAZIO }) }
  function abrirEdicao(it) {
    setEditId(it.id)
    setForm({ label: it.label || '', url: it.url || '', username: it.username || '', secret: '', notes: it.notes || '' })
  }

  async function salvar() {
    if (!form.label.trim()) { setErro('Dê um nome ao link (ex.: Site, Painel, Instagram).'); return }
    setSaving(true); setErro('')
    const base = {
      label: form.label.trim(), url: normalizaUrl(form.url) || null,
      username: form.username.trim() || null, notes: form.notes.trim() || null,
    }
    let id = editId
    if (editId) {
      const { data, error } = await supabase.from('client_links')
        .update({ ...base, updated_at: new Date().toISOString() }).eq('id', editId).select('id')
      if (error || !data?.length) { setErro('Não foi possível salvar: ' + (error?.message || 'sem permissão')); setSaving(false); return }
    } else {
      const { data, error } = await supabase.from('client_links')
        .insert({ ...base, client_id: clientId, created_by: email || null }).select('id').single()
      if (error) { setErro('Não foi possível salvar: ' + error.message); setSaving(false); return }
      id = data.id
    }
    if (form.secret) {
      const { error } = await supabase.rpc('client_link_set_secret', { p_id: id, p_secret: form.secret })
      if (error) {
        setErro('Link salvo, mas a senha não: ' + error.message)
        setSaving(false); setForm(null); carregar(); return
      }
    }
    setSaving(false); setForm(null); setEditId(null); flash('Salvo'); carregar()
  }

  async function revelar(it) {
    if (revelados[it.id] !== undefined) { setRevelados(r => { const n = { ...r }; delete n[it.id]; return n }); return }
    const { data, error } = await supabase.rpc('client_link_reveal', { p_id: it.id })
    if (error) { flash('Sem permissão para ver a senha'); return }
    setRevelados(r => ({ ...r, [it.id]: data || '' }))
    setTimeout(() => setRevelados(r => { const n = { ...r }; delete n[it.id]; return n }), 15000)
  }

  async function excluir(it) {
    if (!window.confirm(`Excluir "${it.label}"? Esta ação não pode ser desfeita.`)) return
    const { data, error } = await supabase.from('client_links').delete().eq('id', it.id).select('id')
    if (error || !data?.length) { flash('Não foi possível excluir'); return }
    flash('Excluído'); carregar()
  }

  const inp = 'w-full text-xs border border-border rounded-xl px-3 py-2 bg-surface-2 text-text focus:outline-none focus:border-accent/50 transition-colors'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: color + '20', color }}>
              <KeyRound size={15} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-text">Links importantes</h2>
              <p className="text-[11px] text-muted">{clientName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {aviso && <span className="text-[11px] text-accent font-semibold">{aviso}</span>}
            <button onClick={abrirNovo} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-accent bg-accent/10 hover:bg-accent/20 transition-colors">
              <Plus size={13} /> Adicionar
            </button>
            <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-text-2 hover:bg-surface-2 transition-colors"><X size={14} /></button>
          </div>
        </div>

        <div className="overflow-y-auto p-5 space-y-3">
          {!isDono && (
            <p className="flex items-center gap-1.5 text-[11px] text-muted">
              <Lock size={11} /> Você pode cadastrar acessos. Depois de salvas, as senhas só o administrador consegue ver.
            </p>
          )}
          {erro && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">{erro}</p>}

          {form && (
            <div className="rounded-xl border border-border bg-surface-2/50 p-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input className={inp} placeholder="Nome (ex.: Site, WordPress, Instagram)" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} autoFocus />
                <input className={inp} placeholder="Link (https://...)" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} />
                <input className={inp} placeholder="Login / usuário" autoComplete="off" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
                <input className={inp} type="password" autoComplete="new-password"
                  placeholder={editId ? 'Nova senha (vazio = manter)' : 'Senha'}
                  value={form.secret} onChange={e => setForm({ ...form, secret: e.target.value })} />
              </div>
              <input className={inp} placeholder="Observação (opcional)" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              <div className="flex justify-end gap-2">
                <button onClick={() => { setForm(null); setEditId(null) }} className="px-3 py-1.5 rounded-xl text-xs text-muted hover:bg-surface-2">Cancelar</button>
                <button onClick={salvar} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-accent bg-accent/10 hover:bg-accent/20 disabled:opacity-50">
                  <Check size={13} /> {saving ? 'Salvando…' : 'Salvar'}
                </button>
              </div>
            </div>
          )}

          {loading && <p className="text-xs text-muted">Carregando…</p>}
          {!loading && !erro && !items.length && !form && (
            <p className="text-xs text-muted text-center py-8">Nenhum acesso cadastrado ainda. Clique em Adicionar.</p>
          )}

          {items.map(it => (
            <div key={it.id} className="rounded-xl border border-border p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-text truncate">{it.label}</p>
                  {it.url && (
                    <a href={it.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline break-all">
                      {it.url} <ExternalLink size={10} />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => abrirEdicao(it)} title="Editar" className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-text-2 hover:bg-surface-2"><Pencil size={12} /></button>
                  {isDono && <button onClick={() => excluir(it)} title="Excluir" className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-red-400 hover:bg-red-500/10"><Trash2 size={12} /></button>}
                </div>
              </div>
              {(it.username || it.has_secret) && (
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  {it.username && (
                    <div className="flex items-center gap-1.5 bg-surface-2 rounded-lg px-2.5 py-1.5 min-w-0">
                      <span className="text-muted">Login</span>
                      <span className="text-text truncate flex-1">{it.username}</span>
                      <button onClick={() => copiar(it.username, flash)} className="text-muted hover:text-text-2"><Copy size={12} /></button>
                    </div>
                  )}
                  {it.has_secret && (
                    <div className="flex items-center gap-1.5 bg-surface-2 rounded-lg px-2.5 py-1.5 min-w-0">
                      <span className="text-muted">Senha</span>
                      <span className="text-text truncate flex-1 font-mono">
                        {revelados[it.id] !== undefined ? (revelados[it.id] || '(vazia)') : '••••••••'}
                      </span>
                      {isDono ? (
                        <>
                          <button onClick={() => revelar(it)} title="Ver/ocultar" className="text-muted hover:text-text-2">
                            {revelados[it.id] !== undefined ? <EyeOff size={12} /> : <Eye size={12} />}
                          </button>
                          {revelados[it.id] !== undefined && <button onClick={() => copiar(revelados[it.id], flash)} className="text-muted hover:text-text-2"><Copy size={12} /></button>}
                        </>
                      ) : <Lock size={11} className="text-muted" />}
                    </div>
                  )}
                </div>
              )}
              {it.notes && <p className="mt-2 text-[11px] text-muted">{it.notes}</p>}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
