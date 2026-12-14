import { useState, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Tv, MapPin, Users, Sparkles, MonitorPlay as Youtube, ThumbsUp as Facebook,
  LayoutGrid, Trophy, Heart, Video, CalendarRange, Rocket, TrendingUp, Flag, Clock, Brain,
} from 'lucide-react'
import {
  YT, META, shadow, GLOSSARIO, Dica, Painel, Cabecalho, Barra, Insight, Grade, TopoResultados, AbasResultados,
} from './CacarolaResultadosTri'

const CacarolaMidia = lazy(() => import('./CacarolaMidia'))

const G = {
  ...GLOSSARIO,
  pessoasAno: 'Número informado pelo próprio Meta para o ano inteiro. Cada pessoa conta uma vez só, mesmo que tenha visto anúncios em vários trimestres.',
  contatosYT: 'Soma das pessoas alcançadas em cada trimestre. O YouTube não informa pessoas diferentes para um período tão longo, então uma mesma pessoa pode estar contada mais de uma vez.',
  contatos: 'Soma das pessoas alcançadas em cada trimestre e canal. Uma mesma pessoa pode estar contada mais de uma vez.',
  frequenciaAno: 'Quantas vezes, em média, cada pessoa viu a marca no Meta ao longo do ano.',
  thruplay: 'Vídeo assistido até o fim, ou por pelo menos 15 segundos.',
  objetivo: 'No 1º semestre o objetivo era alcance, e no 2º, engajamento. O Meta entrega cada campanha para o tipo de resultado que ela pede, por isso a taxa de engajamento muda tanto entre os trimestres.',
  shorts: 'No Trimestre 2 rodaram vídeos verticais curtos (Shorts). A partir do Trimestre 3 entrou o filme de 45 segundos.',
  t4: 'Trimestre em andamento, com dados até 13/12.',
  engAno: 'A taxa do ano mistura trimestres de alcance e de engajamento. No ES e em Manaus houve só campanhas de alcance.',
}

const ABAS = [
  { id: 'geral',      label: 'O ano',                 icon: LayoutGrid },
  { id: 'trimestres', label: 'Trimestre a trimestre', icon: CalendarRange },
  { id: 'estados',    label: 'Estados',               icon: MapPin },
  { id: 'projecao',   label: 'Projeção de mídia',     icon: Brain },
]

const TRIS = [
  { t: 'T1', p: 'Jan – Mar', fase: 'Lançamento', obj: 'Alcance', inv: 1315, invF: 'R$ 1.315', exib: '1,08 mi', cont: '438 mil', freq: '2,5', cpm: 'R$ 1,22', eng: '29 mil', taxa: '2,7%', fim: '—', horas: '—' },
  { t: 'T2', p: 'Abr – Jul', fase: 'Escala', obj: 'Alcance', inv: 9762, invF: 'R$ 9.762', exib: '6,34 mi', cont: '2,15 mi', freq: '3,0', cpm: 'R$ 1,48', eng: '297 mil', taxa: '4,9%', fim: '12%', fimDica: true, horas: '279 h' },
  { t: 'T3', p: 'Jul – Out', fase: 'Emoção', obj: 'Engajamento', inv: 21639, invF: 'R$ 21.639', exib: '5,65 mi', cont: '2,0 mi', freq: '3,9', cpm: 'R$ 3,68', eng: '1,91 mi', taxa: '44,3%', fim: '55%', horas: '8.735 h' },
  { t: 'T4', p: 'Out – Dez', fase: 'Consolidação', obj: 'Engajamento', inv: 19968, invF: 'R$ 19.968', exib: '4,72 mi', cont: '1,9 mi', freq: '2,9', cpm: 'R$ 4,08', eng: '1,63 mi', taxa: '41,0%', fim: '54%', horas: '3.716 h', parcial: true },
]

const FASES = [
  { icon: Rocket, t: 'T1 · Lançamento', d: 'A linha de arroz especial foi apresentada com verba enxuta: 438 mil contatos a R$ 3 por mil pessoas. O vídeo gerou o engajamento (5%, contra 0,1% das peças estáticas) e o público de culinária respondeu bem.' },
  { icon: TrendingUp, t: 'T2 · Escala', d: 'A marca foi de 438 mil para 2,15 milhões de contatos, em 4 estados e com campanhas por cidade. Frequência acima de 3 na BA e no ES. Cada tela pede um formato: vertical funciona no celular, e na TV não.' },
  { icon: Heart, t: 'T3 · Emoção', d: 'O foco passou a ser engajamento na BA e em SC. O filme de 45 segundos, na TV, foi assistido até o fim por 55%, e os vídeos com pessoas engajaram mais que o institucional.' },
  { icon: Flag, t: 'T4 · Consolidação', d: 'A atenção se manteve (54% até o fim), mais verba foi para os vídeos com pessoas, o Oeste de SC voltou ao YouTube e a linha Caçarola ganhou campanhas de remarketing.' },
]

function Linha3({ label, dica, a, b, c }) {
  return (
    <div className="grid grid-cols-[1.3fr_1fr_1fr_1fr] items-center gap-3 py-3 border-t border-slate-100 first:border-t-0 text-sm">
      <span className="font-semibold text-slate-600">{label}{dica && <Dica texto={dica} />}</span>
      <span className="font-bold tabular-nums text-text">{a}</span>
      <span className="font-bold tabular-nums text-text">{b}</span>
      <span className="font-black tabular-nums text-text">{c}</span>
    </div>
  )
}

function OAno({ cor }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Painel className="xl:col-span-3">
          <Cabecalho titulo="Painel do ano" sub="01/01 a 13/12/2026" cor={cor} icon={LayoutGrid} />
          <div className="grid grid-cols-[1.3fr_1fr_1fr_1fr] gap-3 pb-2">
            <span />
            <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: META }}><Facebook size={14} /> Meta</span>
            <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: YT }}><Youtube size={14} /> YouTube</span>
            <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: cor }}>Total</span>
          </div>
          <Linha3 label="Investimento" a="R$ 42.433" b="R$ 10.251" c="R$ 52.684" />
          <Linha3 label="Exibições" dica={G.exibicoes} a="15,45 mi" b="2,33 mi" c="17,79 mi" />
          <Linha3 label="Pessoas" dica={`Meta — ${G.pessoasAno} YouTube — ${G.contatosYT}`} a="3,86 mi" b="~1,5 mi" c="" />
          <Linha3 label="Frequência" dica={G.frequenciaAno} a="4,0" b="—" c="" />
          <Linha3 label="CPM" dica={G.cpm} a="R$ 2,75" b="R$ 4,39" c="R$ 2,96" />
          <Linha3 label="Engajamentos" dica={G.engMeta} a="3,87 mi" b="—" c="" />
          <Linha3 label="Vídeos até o fim" dica={`Meta — ${G.thruplay} YouTube — ${G.fim}`} a="708 mil" b="1,25 mi" c="" />
          <Linha3 label="Horas assistidas" dica={G.horas} a="—" b="12.730 h" c="" />
          <Linha3 label="Reações" a="111 mil" b="—" c="" />
        </Painel>

        <Painel className="xl:col-span-2" delay={0.05}>
          <Cabecalho titulo="Resumo do ano" sub="2026 em 6 pontos" cor={cor} icon={Sparkles} />
          <ul className="flex flex-col gap-3.5">
            {[
              ['R$ 52.684', 'investidos: R$ 42.433 no Meta e R$ 10.251 no YouTube.'],
              ['17,8 milhões de exibições', 'nos dois canais.'],
              ['3,86 milhões de pessoas diferentes', 'viram a marca no Meta, em média 4 vezes cada.'],
              ['3,87 milhões de engajamentos', 'no Meta e 12.730 horas de marca na tela no YouTube.'],
              ['1,25 milhão de vídeos', 'assistidos até o fim no YouTube.'],
              ['4 fases:', 'lançamento, escala, emoção e consolidação.'],
            ].map(([b, t], i) => (
              <li key={b} className="flex gap-3">
                <span className="w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: cor + '1a', color: cor }}>{i + 1}</span>
                <p className="text-sm text-slate-600 leading-relaxed"><strong className="text-text font-bold">{b}</strong> {t}</p>
              </li>
            ))}
          </ul>
        </Painel>
      </div>

      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted mb-3 ml-1">A linha do ano</p>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {FASES.map((f, i) => (
            <motion.div key={f.t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}
              className="bg-white rounded-2xl p-5 relative" style={{ boxShadow: shadow }}>
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: cor + '16', color: cor }}><f.icon size={18} /></span>
                <p className="text-sm font-extrabold text-text">{f.t}</p>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted mb-3 ml-1">O que o ano mostra</p>
        <Grade cols="md:grid-cols-2 xl:grid-cols-5">
          <Insight cor={cor} icon={Video} titulo="O vídeo gera o engajamento" texto="Isso apareceu em todos os trimestres." />
          <Insight cor={cor} icon={Users} titulo="Vídeos com pessoas engajam mais" texto='Ação SuperMarket com 55% no T2. "Três famílias" acima de 60% no T3 e no T4.' />
          <Insight cor={cor} icon={Tv} titulo="No YouTube, a TV é o palco" texto="O filme de 45 segundos manteve mais de 50% de conclusão por dois trimestres seguidos." />
          <Insight cor={cor} icon={Heart} titulo="O público mais velho responde mais" texto="Do T1 ao T4, nos dois canais, as faixas acima de 55 anos tiveram o maior engajamento." />
          <Insight cor={cor} icon={MapPin} titulo="SC engaja mais, BA alcança mais" texto="Os dois estados se completam: SC com 41,8% de engajamento no ano e a BA com 1,83 milhão de pessoas." />
        </Grade>
      </div>
    </div>
  )
}

function Trimestres({ cor }) {
  const max = Math.max(...TRIS.map(t => t.inv))
  const linhas = [
    ['Fase', 'fase'], ['Objetivo', 'obj', G.objetivo], ['Investimento', 'invF'], ['Exibições', 'exib', G.exibicoes],
    ['Contatos', 'cont', G.contatos], ['Frequência (Meta)', 'freq', G.frequencia], ['CPM (Meta)', 'cpm', G.cpm],
    ['Engajamentos (Meta)', 'eng', G.engMeta], ['Taxa de engajamento (Meta)', 'taxa', G.objetivo],
    ['YouTube · até o fim', 'fim', G.fim], ['YouTube · horas', 'horas', G.horas],
  ]
  return (
    <div className="flex flex-col gap-5">
      <Painel>
        <Cabecalho titulo="Investimento por trimestre" sub="Meta + YouTube" cor={cor} icon={CalendarRange} />
        <div className="grid grid-cols-4 gap-3 sm:gap-5 items-end h-56">
          {TRIS.map((t, i) => (
            <div key={t.t} className="flex flex-col items-center justify-end h-full gap-2">
              <span className="text-sm font-black tabular-nums text-text">{t.invF}</span>
              <motion.div initial={{ height: 0 }} animate={{ height: `${t.inv / max * 75}%` }} transition={{ delay: 0.15 + i * 0.08, duration: 0.6 }}
                className="w-full rounded-t-xl" style={{ background: i >= 2 ? cor : cor + '80' }} />
              <div className="text-center">
                <p className="text-xs font-extrabold text-text">{t.t} · {t.fase}</p>
                <p className="text-[11px] text-muted">{t.p}{t.parcial && <> · parcial<Dica texto={G.t4} /></>}</p>
              </div>
            </div>
          ))}
        </div>
      </Painel>

      <Painel delay={0.05}>
        <Cabecalho titulo="Os indicadores lado a lado" sub="Cada coluna é um trimestre" cor={cor} icon={LayoutGrid} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="text-left pb-2 px-2" />
                {TRIS.map(t => <th key={t.t} className="text-right pb-2 px-2">{t.t} · {t.p}{t.parcial && ' *'}</th>)}
              </tr>
            </thead>
            <tbody>
              {linhas.map(([l, k, d]) => (
                <tr key={l} className="border-t border-slate-100">
                  <td className="py-2.5 px-2 font-semibold text-slate-600">{l}{d && <Dica texto={d} />}</td>
                  {TRIS.map(t => (
                    <td key={t.t} className="py-2.5 px-2 text-right tabular-nums font-bold text-text">
                      {t[k]}{k === 'fim' && t.fimDica && <Dica texto={G.shorts} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-muted mt-3">* Trimestre em andamento, com dados até 13/12.</p>
      </Painel>

      <Grade cols="md:grid-cols-2 xl:grid-cols-4">
        <Insight cor={cor} icon={TrendingUp} titulo="De 438 mil para 2 milhões" texto="O alcance por trimestre cresceu quase 5 vezes do lançamento (T1) para a escala (T2) e se manteve perto de 2 milhões de contatos." />
        <Insight cor={cor} icon={Heart} titulo="Do alcance ao engajamento" texto="No 2º semestre, o objetivo passou a ser engajamento, e a taxa no Meta foi de cerca de 5% para mais de 40%." />
        <Insight cor={cor} icon={Youtube} titulo="O filme de 45s mudou o YouTube" texto="Dos Shorts do T2 (12% até o fim) para o filme do T3 e do T4 (54% a 55%), com mais de 12 mil horas assistidas." />
        <Insight cor={cor} icon={Clock} titulo="T4 em andamento" texto="Com dados até 13/12, o T4 já soma R$ 19.968 e 1,9 milhão de contatos." />
      </Grade>
    </div>
  )
}

function Estados({ cor }) {
  const estados = [
    { uf: 'SC', t: 'Santa Catarina', inv: 'R$ 24.276', p: '1,20 mi', f: '4,1', e: '41,8%', selo: 'Mais engajado', top: true },
    { uf: 'BA', t: 'Bahia', inv: 'R$ 23.734', p: '1,83 mi', f: '4,2', e: '21,5%', selo: 'Maior alcance' },
    { uf: 'ES', t: 'Espírito Santo', inv: 'R$ 3.461', p: '512 mil', f: '4,1', e: '2,7%' },
    { uf: 'RJ', t: 'Rio de Janeiro', inv: 'R$ 922', p: '256 mil', f: '1,8', e: '18,2%' },
    { uf: 'AM', t: 'Manaus', inv: 'R$ 201', p: '100 mil', f: '1,7', e: '0,1%' },
  ]
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {estados.map((g, i) => (
          <motion.div key={g.t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl p-5" style={{ boxShadow: shadow, outline: g.top ? `2px solid ${cor}` : 'none' }}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{g.uf}</span>
                <p className="text-base font-extrabold text-text mt-1.5">{g.t}</p>
              </div>
              {g.selo && <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-1 rounded-md text-right" style={{ background: cor + '16', color: cor }}>{g.selo}</span>}
            </div>
            <p className="text-2xl font-black tabular-nums text-text mt-4">{g.p}</p>
            <p className="text-[11px] text-muted">pessoas diferentes · Meta<Dica texto={G.pessoasAno} /></p>
            <div className="mt-3">
              {[
                ['Investimento', g.inv, 'Meta + YouTube no ano.'],
                ['Frequência', g.f, G.frequenciaAno],
                ['Engajamento (Meta)', g.e, G.engAno],
              ].map(([k, v, d]) => (
                <div key={k} className="flex justify-between gap-3 py-2 border-t border-slate-100 text-sm">
                  <span className="text-slate-600">{k}{d && <Dica texto={d} />}</span>
                  <span className="font-bold tabular-nums text-text">{v}</span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Painel>
          <Cabecalho titulo="Investimento por estado" sub="Meta + YouTube no ano" cor={cor} icon={MapPin} />
          <div className="flex flex-col gap-3.5">
            <Barra label="Santa Catarina · R$ 24.276" valor={46} max={50} cor={cor} forte />
            <Barra label="Bahia · R$ 23.734" valor={45} max={50} cor={cor} />
            <Barra label="Espírito Santo · R$ 3.461" valor={7} max={50} cor={cor} />
            <Barra label="Rio de Janeiro · R$ 922" valor={2} max={50} cor={cor} />
            <Barra label="Manaus e SP · R$ 243" valor={0.5} max={50} cor={cor} />
          </div>
          <p className="text-[11px] text-muted mt-3">Percentual do investimento total do ano.</p>
        </Painel>
        <Painel delay={0.05}>
          <Cabecalho titulo="Santa Catarina x Bahia por trimestre" sub="Taxa de engajamento no Meta" cor={META} icon={Trophy} />
          <div className="grid grid-cols-[0.8fr_1fr_1fr] gap-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted">
            <span>Trimestre</span><span>Santa Catarina</span><span>Bahia</span>
          </div>
          {[['T1 · alcance', '3,8%', '2,8%'], ['T2 · alcance', '10,4%', '3,6%'], ['T3 · engajamento', '50,3%', '39,6%'], ['T4 · engajamento', '46,2%', '35,6%']].map(([t, a, b]) => (
            <div key={t} className="grid grid-cols-[0.8fr_1fr_1fr] gap-2 py-2.5 border-t border-slate-100 text-sm">
              <span className="text-slate-600">{t}</span>
              <span className="font-black tabular-nums" style={{ color: META }}>{a}</span>
              <span className="font-bold tabular-nums text-text">{b}</span>
            </div>
          ))}
          <p className="text-xs text-slate-600 mt-3">Santa Catarina engajou mais que a Bahia em todos os trimestres.<Dica texto={G.objetivo} /></p>
        </Painel>
      </div>

      <Grade>
        <Insight cor={cor} icon={MapPin} titulo="BA e SC são o centro do ano" texto="Juntos, receberam 91% do investimento, quase meio a meio." />
        <Insight cor={cor} icon={Users} titulo="A Bahia alcança mais" texto="1,83 milhão de pessoas diferentes no Meta, o maior alcance entre os estados." />
        <Insight cor={cor} icon={Heart} titulo="Santa Catarina engaja mais" texto="41,8% de engajamento no ano e à frente da BA em todos os trimestres." />
        <Insight cor={cor} icon={TrendingUp} titulo="ES, RJ e Manaus no 1º semestre" texto="Os três estados receberam ações de alcance no T1 e no T2, somando cerca de 870 mil pessoas." />
      </Grade>
    </div>
  )
}

export default function CacarolaAno({ color = '#f87171' }) {
  const [aba, setAba] = useState('geral')
  return (
    <div className="w-full flex flex-col gap-5">
      <TopoResultados color={color}
        eyebrow="Caçarola · Visão do ano"
        titulo="Resultados 2026"
        objetivo="Alcance no 1º semestre · engajamento e alcance no 2º semestre"
        chips={[[CalendarRange, '01/01 a 13/12/2026'], [Facebook, 'Meta'], [Youtube, 'YouTube']]}
        investimento="R$ 52.684"
        kpis={[
          ['Exibições', '17,8 mi', G.exibicoes],
          ['Pessoas · Meta', '3,86 mi', G.pessoasAno],
          ['Frequência · Meta', '4,0', G.frequenciaAno],
          ['Engajamentos · Meta', '3,87 mi', G.engMeta],
          ['Horas · YouTube', '12.730 h', G.horas],
          ['Vídeos até o fim · YouTube', '1,25 mi', G.fim],
        ]} />

      <AbasResultados abas={ABAS} aba={aba} setAba={setAba} color={color} />

      <AnimatePresence mode="wait">
        <motion.div key={aba} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
          {aba === 'geral'      && <OAno cor={color} />}
          {aba === 'trimestres' && <Trimestres cor={color} />}
          {aba === 'estados'    && <Estados cor={color} />}
          {aba === 'projecao'   && (
            <Suspense fallback={<p className="text-sm text-muted p-6">Carregando…</p>}>
              <CacarolaMidia color={color} />
            </Suspense>
          )}
        </motion.div>
      </AnimatePresence>

      <p className="text-[11px] text-muted text-center pb-2">Fontes: Gerenciador de Anúncios do Meta e Google Ads (YouTube). Dados de 01/01 a 13/12/2026.</p>
    </div>
  )
}
