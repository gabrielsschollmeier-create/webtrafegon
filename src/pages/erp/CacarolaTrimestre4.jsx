import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Tv, Smartphone, MapPin, Users, Sparkles, MonitorPlay as Youtube, ThumbsUp as Facebook,
  LayoutGrid, Trophy, Heart, Wallet, Clock, Repeat, Eye, Target, ShoppingCart,
} from 'lucide-react'
import {
  YT, META, shadow, GLOSSARIO, Dica, Painel, Cabecalho, Kpi, Barra, Insight, Grade, Linha, TopoResultados, AbasResultados,
} from './CacarolaResultadosTri'

const G = {
  ...GLOSSARIO,
  emAndamento: 'Trimestre ainda em andamento: os números vão de 24/10 a 13/12 e serão completados até o fim do período.',
  faixaCortes: 'As campanhas de cortes rodam na mesma região, e uma mesma pessoa pode ter sido alcançada por mais de uma. Por isso o número real fica nessa faixa.',
  vtLongo: 'Seis vídeos longos novos, no ar desde 09/11 na Grande Florianópolis.',
  sc45: 'O filme de 45 segundos voltou a rodar em Santa Catarina em novembro, no Leste e no Oeste e Serra.',
  remarketing30: 'Anúncios mostrados para quem interagiu com a marca nos últimos 30 dias, em SC e na BA.',
  floripa: 'Campanha "Florianópolis - Outubro", direcionada aos públicos dos supermercados parceiros (Imperatriz, Brasil Atacadista e Atacadão). Rodou até o início de novembro e está pausada.',
  metaSC: 'No Meta, os grupos de Santa Catarina foram montados por ordem alfabética de cidades, e não por região. Por isso, em SC, o Meta só pode ser lido para o estado como um todo.',
}

const ABAS = [
  { id: 'geral',   label: 'Visão geral', icon: LayoutGrid },
  { id: 'youtube', label: 'YouTube',     icon: Youtube },
  { id: 'meta',    label: 'Meta',        icon: Facebook },
  { id: 'regioes', label: 'Regiões',     icon: MapPin },
]

function VisaoGeral({ cor }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Painel className="xl:col-span-3">
          <Cabecalho titulo="YouTube x Meta" sub="Os dois canais lado a lado" cor={cor} icon={LayoutGrid} />
          <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-3 pb-2">
            <span />
            <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: YT }}><Youtube size={14} /> YouTube</span>
            <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: META }}><Facebook size={14} /> Meta</span>
          </div>
          <Linha label="Período" dica={G.emAndamento} yt="24/10 a 13/12" meta="24/10 a 13/12" />
          <Linha label="Investimento" yt="R$ 3.722" meta="R$ 16.246" />
          <Linha label="Exibições" dica={G.exibicoes} yt="735 mil" meta="3,99 mi" />
          <Linha label="Pessoas alcançadas" dica={G.alcance} yt="~490 mil" meta="1,40 mi" />
          <Linha label="Frequência" dica={G.frequencia} yt="1,5" meta="2,9" />
          <Linha label="CPM" dica={G.cpm} yt="R$ 5,06" meta="R$ 4,08" />
          <Linha label="Custo por mil pessoas" dica={G.custoPessoa} yt="R$ 7,60" meta="R$ 11,62" />
          <Linha label="Engajamento" dica={`YouTube — ${G.fim} Meta — ${G.engMeta}`} yt="54% até o fim" meta="41,0%" />
          <Linha label="Taxa de visualização" dica={G.visualizacao} yt="58,3%" meta="—" />
          <Linha label="Custo unitário" dica={`YouTube — ${G.cpv} Meta — ${G.custoEng}`} yt="R$ 0,008 / visualização" meta="R$ 0,0099 / engajamento" />
          <Linha label="Onde" yt="92% na TV da sala" meta="Feed e Reels" />
        </Painel>

        <Painel className="xl:col-span-2" delay={0.05}>
          <Cabecalho titulo="Resumo" sub="O trimestre até agora, em 6 pontos" cor={cor} icon={Sparkles} />
          <ul className="flex flex-col gap-3.5">
            {[
              ['R$ 19.968', 'investidos nos dois canais, de 24/10 a 13/12.'],
              ['4,72 milhões de exibições', 'e cerca de 1,9 milhão de contatos com pessoas.'],
              ['3.716 horas', 'de marca na tela no YouTube, e 54% assistiram ao filme de 45 segundos até o fim.'],
              ['1,63 milhão de engajamentos', 'no Meta, com cada pessoa vendo a marca 2,9 vezes.'],
              ['O Oeste e a Serra de SC', 'voltaram ao YouTube em novembro, com Chapecó e Lages liderando a entrega.'],
              ['Santa Catarina', 'segue engajando mais no Meta: 46% contra 36% na BA.'],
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

      <Painel delay={0.1}>
        <Cabecalho titulo="Análise do trimestre (parcial)" cor={cor} icon={Target} />
        <p className="text-sm text-slate-600 leading-relaxed">
          O trimestre mantém a <strong className="text-text">estratégia de engajamento com alcance</strong> nos dois estados. No YouTube, o filme de 45 segundos segue no mesmo patamar de atenção do trimestre anterior (54% até o fim) e voltou a cobrir o Oeste e a Serra de Santa Catarina.
          Os cortes de 6 segundos chegaram a 80% de conclusão, e seis vídeos longos novos entraram no ar em 09/11 na Grande Florianópolis.
          No Meta, a verba passou a se concentrar mais nos vídeos com pessoas, como "Três famílias", que manteve 61% de engajamento, e a linha Caçarola ganhou campanhas de remarketing em SC e na BA.
          O público acima de 55 anos segue como o mais receptivo nos dois canais.
        </p>
      </Painel>

      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted mb-3 ml-1">O que os dois canais mostram juntos</p>
        <Grade>
          <Insight cor={cor} icon={Tv} titulo="O filme segue prendendo" texto="No YouTube, 54% assistiram ao filme de 45 segundos até o fim, mesmo patamar do Trimestre 3 (55%)." />
          <Insight cor={cor} icon={Users} titulo="Vídeos com pessoas engajam mais" texto='No Meta, o vídeo "Três famílias" engajou 61%, contra 33% do filme institucional.' />
          <Insight cor={cor} icon={Heart} titulo="Público mais velho responde mais" texto="No Meta, o engajamento vai de 27% (18 a 24 anos) a 53% (65+). Esse público recebeu 28% da verba." />
          <Insight cor={cor} icon={Repeat} titulo="Remarketing para quem já conhece" texto="As campanhas da linha Caçarola falaram com 284 mil pessoas que já interagiram com a marca, com 62 mil reações." />
        </Grade>
      </div>
    </div>
  )
}

function YouTubeAba() {
  const grupos = [
    { t: 'Bahia · filme de 45s', inv: 'R$ 1.426', p: '278 mil', vis: '57,6%', fim: '54%', comp: 'R$ 8,81', h: '2.518 h' },
    { t: 'SC · filme de 45s', dica: G.sc45, inv: 'R$ 546', p: '104 mil', vis: '60,5%', fim: '56%', comp: 'R$ 9,43', h: '917 h' },
    { t: 'SC · cortes de 6s', dica: G.cortes, inv: 'R$ 853', p: '102 – 291 mil', dicaP: G.faixaCortes, vis: '—', fim: '80%', comp: 'R$ 3,59', h: '—', melhor: true },
    { t: 'SC · vídeos longos', dica: G.vtLongo, inv: 'R$ 897', p: '5 – 25 mil', dicaP: G.faixaCortes, vis: '23,8%', fim: '8%', comp: 'R$ 307', h: '—' },
  ]
  return (
    <div className="flex flex-col gap-5">
      <Grade cols="sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Horas assistidas" valor="3.716 h" sub="R$ 1,00 por hora" dica={G.horas} cor={YT} destaque />
        <Kpi label="Assistiram até o fim" valor="54%" sub="filme de 45s" dica={G.fim} cor={YT} destaque />
        <Kpi label="Taxa de visualização" valor="58,3%" sub="R$ 0,008 por visualização" dica={G.visualizacao} cor={YT} />
        <Kpi label="Pessoas alcançadas" valor="~490 mil" sub="R$ 7,60 por mil pessoas" dica={G.alcance} cor={YT} />
      </Grade>

      <Grade cols="md:grid-cols-2 xl:grid-cols-4">
        {grupos.map((e, i) => (
          <Painel key={e.t} delay={0.05 * i}>
            <div className="flex items-center justify-between mb-4 gap-2">
              <p className="text-sm font-extrabold text-text">{e.t}{e.dica && <Dica texto={e.dica} />}</p>
              {e.melhor && <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-md whitespace-nowrap" style={{ background: YT + '14', color: YT }}>Maior conclusão</span>}
            </div>
            <p className="text-3xl font-black tabular-nums text-text">{e.fim}</p>
            <p className="text-xs text-muted mb-4">assistiram até o fim<Dica texto={G.fim} /></p>
            {[
              ['Investimento', e.inv],
              ['Pessoas', e.p, e.dicaP || G.alcance],
              ['Taxa de visualização', e.vis, G.visualizacao],
              ['Custo por mil completos', e.comp, G.completos],
              ['Horas assistidas', e.h, G.horas],
            ].map(([k, v, d]) => (
              <div key={k} className="flex justify-between gap-3 py-2 border-t border-slate-100 text-sm">
                <span className="text-slate-600">{k}{d && <Dica texto={d} />}</span>
                <span className="font-bold tabular-nums text-text text-right">{v}</span>
              </div>
            ))}
          </Painel>
        ))}
      </Grade>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Painel>
          <Cabecalho titulo="Quanto do filme as pessoas assistem" sub="Filme de 45s · % das exibições em cada ponto" cor={YT} icon={Eye} />
          <div className="flex items-end gap-3 h-48">
            {[['Início', 100], ['25%', 70], ['50%', 61], ['75%', 57], ['Fim', 54]].map(([l, v], i) => (
              <div key={l} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                <span className="text-sm font-black tabular-nums text-text">{v}%</span>
                <motion.div initial={{ height: 0 }} animate={{ height: `${v * 0.8}%` }} transition={{ delay: 0.2 + i * 0.07, duration: 0.6 }}
                  className="w-full rounded-t-lg" style={{ background: i === 4 ? YT : YT + '80' }} />
                <span className="text-[11px] text-muted">{l}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-600 mt-4 leading-relaxed">O mesmo desenho do Trimestre 3: depois da metade, quase ninguém sai.</p>
        </Painel>

        <Painel delay={0.05}>
          <Cabecalho titulo="Onde e quando assistem" sub="Filme de 45s · assistiram até o fim" cor={YT} icon={Tv} />
          <div className="flex flex-col gap-3.5">
            <Barra label="TV · 92% das exibições" valor={56} cor={YT} forte />
            <Barra label="Computador · 2%" valor={62} cor={YT} />
            <Barra label="Celular · 5%" valor={32} cor={YT} />
          </div>
          <div className="h-px bg-slate-100 my-4" />
          <div className="flex flex-col gap-3.5">
            <Barra label="Madrugada (0h–5h)" valor={63} cor={YT} forte />
            <Barra label="Manhã (6h–11h)" valor={57} cor={YT} />
            <Barra label="Tarde (12h–17h)" valor={54} cor={YT} />
            <Barra label="Noite (18h–23h)" valor={51} cor={YT} />
          </div>
        </Painel>

        <Painel delay={0.1}>
          <Cabecalho titulo="Para quem" sub="Assistiram até o fim" cor={YT} icon={Users} />
          <div className="grid grid-cols-6 gap-1.5 items-end h-28">
            {[['18–24', 51], ['25–34', 53], ['35–44', 53], ['45–54', 54], ['55–64', 53], ['65+', 51]].map(([l, v], i) => (
              <div key={l} className="flex flex-col items-center justify-end h-full gap-1">
                <span className="text-[11px] font-black tabular-nums">{v}%</span>
                <motion.div initial={{ height: 0 }} animate={{ height: `${v}%` }} transition={{ delay: 0.2 + i * 0.05 }}
                  className="w-full rounded-t-md" style={{ background: YT + '99' }} />
                <span className="text-[10px] text-muted">{l}</span>
              </div>
            ))}
          </div>
          <div className="h-px bg-slate-100 my-4" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Cortes de 6s · públicos</p>
          <div className="flex flex-col gap-3">
            <Barra label="Compradores" valor={84} cor={YT} forte />
            <Barra label="Quem faz receitas rápidas" valor={82} cor={YT} />
            <Barra label="Quem gosta de cozinhar" valor={78} cor={YT} />
          </div>
        </Painel>
      </div>

      <Grade>
        <Insight cor={YT} icon={Heart} titulo="O filme segue prendendo" texto="54% assistiram ao filme de 45 segundos até o fim, contra 55% no Trimestre 3." />
        <Insight cor={YT} icon={Tv} titulo="A TV segue como palco" texto="92% das exibições do filme foram na TV, com 56% de conclusão. No celular, 32%." />
        <Insight cor={YT} icon={Clock} titulo="Madrugada com mais atenção" texto="63% de conclusão de madrugada, contra 51% à noite. O mesmo padrão dos trimestres anteriores." />
        <Insight cor={YT} icon={Trophy} titulo="Cortes de 6s chegaram a 80%" texto="A conclusão dos cortes subiu de 66% no Trimestre 3 para 80%. O Corte 3 teve 82%." />
        <Insight cor={YT} icon={MapPin} titulo="SC voltou a ter o filme de 45s" texto="Desde novembro, com Chapecó (15%) e Lages (13%) liderando a entrega e 56% de conclusão." />
        <Insight cor={YT} icon={Sparkles} titulo="Vídeos longos novos" texto="Seis vídeos no ar desde 09/11 na Grande Florianópolis, com 8% de conclusão. O Vídeo 06 teve o melhor resultado (23%)." />
      </Grade>
    </div>
  )
}

function MetaAba() {
  const criativos = [
    { n: 'Vídeo "Três famílias"', verba: 16.2, eng: 61, obs: 'Em SC: 62%', thumb: { href: 'https://www.facebook.com/103072508243465_1460156396132772' } },
    { n: 'Vídeo de lançamento "Dose dupla"', verba: 24.3, eng: 47, thumb: { src: '/criativos/cacarola/dose-dupla.jpg', href: 'https://www.facebook.com/103072508243465_1412274457671479' } },
    { n: 'Vídeo "Família Cardoso"', verba: 9.9, eng: 45, thumb: { href: 'https://www.facebook.com/103072508243465_1368759188605827' } },
    { n: 'Vídeo "Origem do nosso amor"', verba: 2.4, eng: 41, thumb: { href: 'https://www.facebook.com/103072508243465_1446210104194068' } },
    { n: 'Vídeo "Marcelo"', verba: 3.4, eng: 38, obs: 'só em Florianópolis', thumb: { src: '/criativos/cacarola/marcelo.jpg', href: 'https://www.facebook.com/103072508243465_2490857771402863' } },
    { n: 'Filme institucional "A Origem do Amor"', verba: 37.8, eng: 33, thumb: { src: '/criativos/cacarola/origem-do-amor.jpg', href: 'https://www.facebook.com/103072508243465_1439545048193907' } },
    { n: 'Vídeo "Ésio"', verba: 2.7, eng: 32, obs: 'só em Florianópolis', thumb: { src: '/criativos/cacarola/esio.jpg', href: 'https://www.facebook.com/103072508243465_1413027947010207' } },
  ]
  return (
    <div className="flex flex-col gap-5">
      <Grade cols="sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Engajamentos" valor="1,63 mi" sub="R$ 0,0099 cada" dica={G.engMeta} cor={META} destaque />
        <Kpi label="Frequência" valor="2,9" sub="vezes por pessoa" dica={G.frequencia} cor={META} destaque />
        <Kpi label="Pessoas alcançadas" valor="1,40 mi" sub="R$ 11,62 por mil pessoas" dica={G.custoPessoa} cor={META} />
        <Kpi label="Taxa de engajamento" valor="41,0%" sub="CPM R$ 4,08" dica={G.engMeta} cor={META} />
      </Grade>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Painel className="xl:col-span-2">
          <Cabecalho titulo="Santa Catarina x Bahia" cor={META} icon={MapPin} />
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[['Santa Catarina', '46,2%', true], ['Bahia', '35,6%', false]].map(([e, v, m]) => (
              <div key={e} className="rounded-xl p-4" style={{ background: m ? META + '10' : '#f6f7fb' }}>
                <p className="text-xs font-bold text-muted">{e}</p>
                <p className="text-3xl font-black tabular-nums mt-1" style={{ color: m ? META : '#1a1d2e' }}>{v}</p>
                <p className="text-[11px] text-muted">de engajamento<Dica texto={G.engMeta} /></p>
              </div>
            ))}
          </div>
          {[
            ['Investimento', 'R$ 9.417', 'R$ 6.823'],
            ['Pessoas', '758 mil', '642 mil'],
            ['Frequência', '2,6', '3,1', G.frequencia],
            ['Custo por engajamento', 'R$ 0,0102', 'R$ 0,0097', G.custoEng],
          ].map(([k, a, b, d]) => (
            <div key={k} className="grid grid-cols-[1.4fr_1fr_1fr] gap-2 py-2.5 border-t border-slate-100 text-sm">
              <span className="text-slate-600">{k}{d && <Dica texto={d} />}</span>
              <span className="font-bold tabular-nums text-text">{a}</span>
              <span className="font-bold tabular-nums text-text">{b}</span>
            </div>
          ))}
        </Painel>

        <Painel className="xl:col-span-3" delay={0.05}>
          <Cabecalho titulo="Engajamento por criativo" sub="Campanhas da Edição Especial · engajamento e fatia da verba" cor={META} icon={Trophy} />
          <div className="flex flex-col gap-4">
            {criativos.map((c, i) => (
              <div key={c.n} className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-x-4 gap-y-1 items-center">
                <Barra label={c.n} valor={c.eng} max={70} cor={META} sub={c.obs} delay={i * 0.06} forte={i === 0} thumb={c.thumb} />
                <div className="sm:text-right">
                  <span className="text-[11px] text-muted">verba </span>
                  <span className={`text-sm font-black tabular-nums ${c.verba > 20 ? 'text-text' : 'text-slate-500'}`}>{String(c.verba).replace('.', ',')}%</span>
                </div>
              </div>
            ))}
          </div>
        </Painel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Painel>
          <Cabecalho titulo="Para quem" sub="Taxa de engajamento por idade" cor={META} icon={Users} />
          <div className="grid grid-cols-6 gap-1.5 items-end h-36">
            {[['18–24', 27.1], ['25–34', 31.5], ['35–44', 35.7], ['45–54', 40.8], ['55–64', 46.2], ['65+', 52.6]].map(([l, v], i) => (
              <div key={l} className="flex flex-col items-center justify-end h-full gap-1">
                <span className="text-[11px] font-black tabular-nums">{String(v).replace('.', ',')}%</span>
                <motion.div initial={{ height: 0 }} animate={{ height: `${v / 55 * 100}%` }} transition={{ delay: 0.2 + i * 0.05 }}
                  className="w-full rounded-t-md" style={{ background: i === 5 ? META : META + '80' }} />
                <span className="text-[10px] text-muted">{l}</span>
              </div>
            ))}
          </div>
          <div className="h-px bg-slate-100 my-4" />
          <div className="flex flex-col gap-3">
            <Barra label="Mulheres · 63% da verba" valor={43.6} max={55} cor={META} forte />
            <Barra label="Homens · 37% da verba" valor={37.1} max={55} cor={META} />
          </div>
        </Painel>
        <Painel delay={0.05}>
          <Cabecalho titulo="Onde" sub="Taxa de engajamento por posicionamento" cor={META} icon={Smartphone} />
          <div className="flex flex-col gap-3.5">
            <Barra label="Feed do Facebook · 38% da verba" valor={45.7} max={50} cor={META} forte />
            <Barra label="Reels do Facebook · 11%" valor={45.5} max={50} cor={META} />
            <Barra label="Feed do Instagram · 37%" valor={37.1} max={50} cor={META} />
            <Barra label="Reels do Instagram · 13%" valor={34.8} max={50} cor={META} />
            <Barra label="Stories do Instagram · 1%" valor={3.6} max={50} cor={META} />
          </div>
        </Painel>
      </div>

      <Painel>
        <Cabecalho titulo="Outras campanhas do período" sub="Somadas nos totais do Meta" cor={META} icon={ShoppingCart} />
        <div className="overflow-x-auto">
          <div className="grid grid-cols-[1.7fr_0.9fr_0.8fr_0.8fr_0.8fr] gap-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted min-w-[560px]">
            <span>Campanha</span><span>Investimento</span><span>Pessoas</span><span>Engajamento</span><span>Reações</span>
          </div>
          {[
            ['Remarketing · linha Caçarola (SC e BA)', 'R$ 3.686', '284 mil', '40,3%', '62 mil', G.remarketing30],
            ['Florianópolis · supermercados parceiros', 'R$ 1.264', '48 mil', '26,3%', '6,2 mil', G.floripa],
          ].map(([c, inv, p, e, r, d]) => (
            <div key={c} className="grid grid-cols-[1.7fr_0.9fr_0.8fr_0.8fr_0.8fr] gap-2 py-2.5 border-t border-slate-100 text-sm items-center min-w-[560px]">
              <span className="font-semibold text-text">{c}<Dica texto={d} /></span>
              <span className="tabular-nums text-slate-700">{inv}</span>
              <span className="tabular-nums text-slate-700">{p}</span>
              <span className="tabular-nums font-bold text-text">{e}</span>
              <span className="tabular-nums text-slate-700">{r}</span>
            </div>
          ))}
        </div>
        <div className="h-px bg-slate-100 my-4" />
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-3">Remarketing · engajamento por criativo</p>
        <div className="flex flex-col gap-3">
          <Barra label='Vídeo "Algo novo está chegando"' valor={57.2} max={60} cor={META} forte thumb={{ src: '/criativos/cacarola/dose-dupla.jpg', href: 'https://www.facebook.com/103072508243465_1412274457671479' }} />
          <Barra label='Vídeo "Ver o bolo crescer no forno" · 54% da verba' valor={38.3} max={60} cor={META} thumb={{ src: '/criativos/cacarola/bolo-crescer.jpg', href: 'https://www.facebook.com/103072508243465_1810562037061195' }} />
          <Barra label='Vídeo "Toda grande receita começa por uma boa escolha"' valor={36.3} max={60} cor={META} thumb={{ src: '/criativos/cacarola/grande-receita.jpg', href: 'https://www.facebook.com/103072508243465_1365902645754647' }} />
        </div>
      </Painel>

      <Grade>
        <Insight cor={META} icon={Trophy} titulo='"Três famílias" ganhou espaço' texto="A fatia da verba subiu de 4,6% no Trimestre 3 para 16,2%, e o engajamento se manteve em 61%." />
        <Insight cor={META} icon={Users} titulo="65+ é o público mais receptivo" texto="53% de engajamento e 28% da verba. Entre 18 e 24 anos, 27%." />
        <Insight cor={META} icon={Facebook} titulo="Feed do Facebook lidera" texto="Maior taxa de engajamento (46%) e a maior fatia da verba (38%)." />
        <Insight cor={META} icon={Heart} titulo="Remarketing com muitas reações" texto="As campanhas da linha Caçarola somaram 62 mil reações, falando com quem já interagiu com a marca." />
      </Grade>
    </div>
  )
}

function RegioesAba({ cor }) {
  const regioes = [
    { r: 'Salvador e Recôncavo', uf: 'BA', p: '102 mil', fim: '53%', c: 'R$ 4,65', mp: '133 mil', me: '34%', selo: 'Alcance mais barato da BA' },
    { r: 'Cacaueira e Baixo Sul', uf: 'BA', p: '85 mil', fim: '54%', c: 'R$ 5,62', mp: '277 mil', me: '36%' },
    { r: 'Extremo Sul', uf: 'BA', p: '91 mil', fim: '54%', c: 'R$ 5,21', mp: '179 mil', me: '37%', selo: 'Mais engajada da BA' },
    { r: 'Leste (litoral e vale)', uf: 'SC', p: '55 mil', fim: '57%', c: 'R$ 4,95', mp: '758 mil', mpDica: true, me: '46%', selo: 'Maior conclusão do filme', top: true },
    { r: 'Oeste e Serra', uf: 'SC', p: '49 mil', fim: '56%', c: 'R$ 5,63', mp: null, me: null, selo: 'Voltou em novembro' },
    { r: 'Grande Florianópolis', uf: 'SC', sub: 'cortes de 6s', p: '102 – 291 mil', fim: '80%', c: 'R$ 2,93', mp: '48 mil', mpFlo: true, me: '26%', selo: 'Menor custo por pessoa' },
  ]
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {regioes.map((g, i) => (
          <motion.div key={g.r} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl p-5 flex flex-col"
            style={{ boxShadow: shadow, outline: g.top ? `2px solid ${cor}` : 'none' }}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{g.uf}</span>
                <p className="text-base font-extrabold text-text mt-1.5">{g.r}</p>
                {g.sub && <p className="text-xs text-muted">{g.sub}</p>}
              </div>
              {g.selo && <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-1 rounded-md text-right" style={{ background: cor + '16', color: cor }}>{g.selo}</span>}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl p-3" style={{ background: YT + '0a' }}>
                <p className="text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1" style={{ color: YT }}><Youtube size={12} /> YouTube</p>
                <p className="text-xl font-black tabular-nums text-text mt-1.5">{g.p}</p>
                <p className="text-[11px] text-muted">pessoas<Dica texto={g.sub ? G.faixaCortes : G.alcance} /></p>
                <p className="text-sm font-bold tabular-nums text-text mt-2">{g.fim} <span className="text-[11px] font-medium text-muted">até o fim<Dica texto={G.fim} /></span></p>
                <p className="text-sm font-bold tabular-nums text-text">{g.c} <span className="text-[11px] font-medium text-muted">/mil pessoas<Dica texto={G.custoPessoa} /></span></p>
              </div>
              <div className="rounded-xl p-3" style={{ background: META + '0a' }}>
                <p className="text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1" style={{ color: META }}><Facebook size={12} /> Meta</p>
                {g.mp ? (
                  <>
                    <p className="text-xl font-black tabular-nums text-text mt-1.5">{g.mp}</p>
                    <p className="text-[11px] text-muted">pessoas{g.mpDica && <> · estado todo<Dica texto={G.metaSC} /></>}{g.mpFlo && <> · campanha local<Dica texto={G.floripa} /></>}</p>
                    <p className="text-sm font-bold tabular-nums text-text mt-2">{g.me} <span className="text-[11px] font-medium text-muted">engajamento<Dica texto={G.engMeta} /></span></p>
                  </>
                ) : (
                  <p className="text-xs text-muted mt-2 leading-relaxed">Incluído no total de Santa Catarina.<Dica texto={G.metaSC} /></p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <Grade>
        <Insight cor={cor} icon={MapPin} titulo="Oeste e Serra de volta ao YouTube" texto="Desde novembro, Chapecó (15%) e Lages (13%) lideram a entrega do filme em SC, com 56% de conclusão." />
        <Insight cor={cor} icon={Heart} titulo="Extremo Sul segue a mais engajada da BA" texto="37% de engajamento no Meta. Salvador e Recôncavo ficaram em 34%." />
        <Insight cor={cor} icon={Trophy} titulo="SC engaja mais que a BA" texto="46% contra 36% no Meta. Nos grupos de SC, de 44% a 55%, com destaque para São José do Cedro a Xaxim (55%)." />
        <Insight cor={cor} icon={Sparkles} titulo="BA x SC no Meta: é o criativo" texto='Com o mesmo vídeo ("Dose dupla"), a diferença é de 4 pontos. O total chega a 13 porque a BA recebeu 63% da verba no filme institucional, contra 20% em SC.' />
      </Grade>
    </div>
  )
}

export default function CacarolaTrimestre4({ color = '#f87171' }) {
  const [aba, setAba] = useState('geral')
  return (
    <div className="w-full flex flex-col gap-5">
      <TopoResultados color={color}
        eyebrow="Caçarola · Trimestre em andamento"
        titulo="Resultados BA e SC · Trimestre 4"
        objetivo="Objetivo: engajamento (primário) e alcance (secundário) · parcial até 13/12"
        chips={[[Youtube, 'YouTube · 24/10 a 13/12'], [Facebook, 'Meta · 24/10 a 13/12'], [Clock, 'Em andamento']]}
        investimento="R$ 19.968"
        kpis={[
          ['Exibições', '4,72 mi', G.exibicoes],
          ['Contatos', '~1,9 mi', G.contatos],
          ['Horas assistidas', '3.716 h', G.horas],
          ['Até o fim · YouTube', '54%', G.fim],
          ['Engajamentos · Meta', '1,63 mi', G.engMeta],
          ['Frequência · Meta', '2,9', G.frequencia],
        ]} />

      <AbasResultados abas={ABAS} aba={aba} setAba={setAba} color={color} />

      <AnimatePresence mode="wait">
        <motion.div key={aba} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
          {aba === 'geral'   && <VisaoGeral cor={color} />}
          {aba === 'youtube' && <YouTubeAba />}
          {aba === 'meta'    && <MetaAba />}
          {aba === 'regioes' && <RegioesAba cor={color} />}
        </motion.div>
      </AnimatePresence>

      <p className="text-[11px] text-muted text-center pb-2">Fontes: Google Ads (YouTube) e Gerenciador de Anúncios do Meta. Dados de 24/10 a 13/12/2026.</p>
    </div>
  )
}
