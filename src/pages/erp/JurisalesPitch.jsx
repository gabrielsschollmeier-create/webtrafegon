import { useState } from 'react'
import { motion } from 'framer-motion'

const CEREJA = '#B5122B'
const GRAFITE = '#1A1A1D'
const ROSA = '#FFF0F2'
const CINZA = '#E2E2E6'
const BRANCO = '#FFFFFF'
const CARTAO = '#26262B'
const TEXTO = '#4A4A52'
const APAGADO = '#8A8A93'

const FONTE = { fontFamily: "'Inter', system-ui, sans-serif" }

const sobe = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
})

const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

const ROTEIRO = {
  capa: {
    etapa: 'Abertura', tempo: '1 min', foco: 'Pedir permissão para perguntar',
    falas: [
      '"Antes de eu mostrar qualquer coisa, posso te fazer algumas perguntas sobre como o escritório consegue cliente hoje?"',
      '"Se no fim não fizer sentido para você, eu mesmo te falo. Combinado?"',
    ],
    exec: ['Confirme quem decide. Se houver sócio, traga para a conversa agora.'],
  },
  situacao: {
    etapa: 'S · Situação', tempo: '3 min', foco: 'Ele fala, você anota com as palavras dele',
    falas: [
      '"De onde vieram os últimos cinco clientes que fecharam com você?"',
      '"Você anuncia hoje? Sozinho ou com agência? Quanto investe por mês?"',
      '"Quando chega um contato novo no WhatsApp, quem responde e em quanto tempo?"',
    ],
    exec: ['Anote as respostas literais. Você vai devolvê-las no fechamento.'],
  },
  indicacao: {
    etapa: 'P · Problema', tempo: '2 min', foco: 'A dor da imprevisibilidade',
    falas: [
      '"Como foram os últimos três meses? Teve mês cheio e mês parado?"',
      '"Quando entra um mês fraco, o que você faz para trazer cliente?"',
    ],
    exec: ['Se ele disser que nunca falta cliente, pergunte quanto quer crescer em 12 meses e de onde virá esse crescimento.'],
  },
  relatorio: {
    etapa: 'P · Problema', tempo: '2 min', foco: 'Ele perceber que não tem o número que importa',
    falas: [
      '"Quanto custou o último cliente que veio de anúncio?"',
      '"Tem tudo neste relatório. Menos a única coluna que paga o seu aluguel."',
    ],
    exec: ['Se ele não souber o número, fique em silêncio. Não salve ele da pergunta.'],
  },
  whatsapp: {
    etapa: 'P · Problema', tempo: '2 min', foco: 'Mostrar o vazamento que ele não vê',
    falas: [
      '"Quantos contatos chegaram no mês passado e não viraram consulta?"',
      '"No escritório piloto, a maior parte da perda estava no atendimento, não no anúncio. Quem paga pelo contato e perde no WhatsApp paga duas vezes."',
    ],
    exec: ['Os 74% são de um escritório. Nunca apresente como média de mercado.'],
  },
  calculadora: {
    etapa: 'I · Implicação', tempo: '3 min', foco: 'Ele mesmo calcula o tamanho da dor',
    falas: [
      '"Quanto vale, em média, um contrato no seu escritório?"',
      '"Quantos contatos você acha que se perdem por mês? Seja conservador."',
      '"Não sou eu dizendo. São os seus números."',
    ],
    exec: ['Use os botões com os números que ELE disser. Depois do total, fique em silêncio.'],
  },
  inimigo: {
    etapa: 'I · Inimigo em comum', tempo: '2 min', foco: 'Ele deixa de se culpar',
    falas: [
      '"Não é culpa sua. O modelo tradicional cobra pela atividade, não pelo resultado do escritório."',
      '"Quanto menos você enxerga, mais você depende de quem enxerga por você."',
    ],
    exec: ['O inimigo é o modelo, nunca uma agência pelo nome nem a agência dele.'],
  },
  necessidade: {
    etapa: 'N · Necessidade', tempo: '2 min', foco: 'Ele diz o que quer e concorda com os critérios',
    falas: [
      '"Se você soubesse, todo mês, quanto custou cada contrato e onde os contatos param, o que mudaria?"',
      '"Qualquer solução que você escolher, comigo ou não, precisa ter essas três coisas. Concorda?"',
    ],
    exec: ['Espere a resposta inteira e anote. Só avance com um "sim" claro aos critérios.'],
  },
  produto: {
    etapa: 'Solução', tempo: '3 min', foco: 'Mostrar só o que resolve a dor que ele contou',
    falas: [
      '"A Jurisales junta o anúncio e o atendimento no mesmo lugar, do contato ao contrato assinado."',
      '"Você me disse que [dor dele]. É aqui que isso aparece."',
    ],
    exec: ['Escolha dois módulos, no máximo. Se for ao vivo, abra o CRM agora.'],
  },
  controle: {
    etapa: 'Solução', tempo: '2 min', foco: 'Tirar o medo de perder o controle',
    falas: [
      '"A conta de anúncios fica no seu nome. Nada muda na campanha sem você confirmar."',
      '"E a gente não promete cliente. Prometer resultado é vedado ao advogado, e a gente respeita isso."',
    ],
    exec: ['Se ele já teve problema com agência, dê tempo a este slide.'],
  },
  ancora: {
    etapa: 'Preço · ancoragem', tempo: '2 min', foco: 'Comparar com o contrato, não com zero',
    falas: [
      '"Antes do preço: se fizer sentido, tem algum outro motivo que te impediria de começar hoje?"',
      '"Você calculou que perde [valor da calculadora] por ano. Olha o que custa enxergar isso."',
    ],
    exec: ['A pergunta de compromisso vem ANTES do preço. Resolva qualquer objeção agora.'],
  },
  entregas: {
    etapa: 'Preço · entregas', tempo: '2 min', foco: 'Indicar um plano, não mostrar três',
    falas: [
      '"O sistema é o mesmo nos três. Muda quanto você usa a inteligência e quanto acompanhamento tem."',
      '"Pelo que você me contou, o plano que faz sentido é o [plano]."',
    ],
    exec: ['Autônomo começando: Essencial. Já anuncia: Profissional. Quer alguém olhando junto: Avançado.'],
  },
  investimento: {
    etapa: 'Preço · investimento', tempo: '2 min', foco: 'Apresentar implantação e parcela com segurança',
    falas: [
      '"A implantação é um valor único de R$ 997. É ela que deixa tudo pronto para você não começar do zero."',
      '"Depois, o plano é 12x de R$ [parcela]. A verba de anúncio vai direto para o Google."',
    ],
    exec: ['Fale o preço e pare de falar. Quem fala primeiro depois do preço perde.', 'Se pedir desconto, volte à calculadora antes de qualquer concessão.'],
  },
  objecoes: {
    etapa: 'Objeções', tempo: 'quando surgir', foco: 'Responder curto e voltar ao fechamento',
    falas: [
      'Ouça a objeção inteira, repita com as palavras dele e só então responda.',
      'Depois: "Isso resolve a sua dúvida?" e volte ao fechamento.',
    ],
    exec: ['Objeção de preço volta à calculadora, nunca ao desconto.'],
  },
  cta: {
    etapa: 'Fechamento', tempo: '2 min', foco: 'Sair com o plano escolhido e a implantação agendada',
    falas: [
      '"Qual plano faz mais sentido para você: o [plano indicado] ou o [outro]?"',
      '"Você me disse que [frase dele na necessidade]. A implantação começa por isso."',
    ],
    exec: ['Dê duas opções, não uma pergunta de sim ou não.', 'Não termine sem a reunião de implantação marcada com dia e hora.'],
  },
}

function Roteiro({ id }) {
  const r = ROTEIRO[id]
  return (
    <div className="h-full flex flex-col p-10 gap-5 overflow-auto" style={{ ...FONTE, background: GRAFITE }}>
      <div className="flex items-center gap-3 flex-wrap">
        <span className="px-3 py-1 rounded-lg text-lg font-extrabold" style={{ background: BRANCO, color: CEREJA }}>{r.etapa}</span>
        <span className="px-3 py-1 rounded-lg text-lg font-extrabold" style={{ background: CEREJA, color: BRANCO }}>{r.tempo}</span>
        <span className="text-lg font-semibold" style={{ color: CINZA }}>{r.foco}</span>
      </div>
      <div className="flex flex-col gap-3">
        <div className="text-[15px] font-extrabold uppercase tracking-widest" style={{ color: ROSA }}>O que falar</div>
        {r.falas.map((f, i) => (
          <div key={i} className="rounded-xl px-5 py-3 text-[20px] leading-relaxed"
            style={{ background: CARTAO, color: BRANCO, borderLeft: `4px solid ${CEREJA}` }}>{f}</div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-[15px] font-extrabold uppercase tracking-widest" style={{ color: ROSA }}>Atenção</div>
        {r.exec.map((e, i) => (
          <div key={i} className="flex gap-3 text-[18px] leading-relaxed" style={{ color: CINZA }}>
            <span style={{ color: CEREJA }}>▸</span><span>{e}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Tela({ claro, children }) {
  return (
    <div className="h-full relative overflow-hidden flex flex-col px-20 py-14"
      style={{ ...FONTE, background: claro ? BRANCO : GRAFITE, color: claro ? GRAFITE : BRANCO }}>
      <div className="flex-1 flex flex-col justify-center pb-10">{children}</div>
      <div className="absolute left-20 right-20 bottom-7 flex items-center justify-between">
        <img src={claro ? '/jurisales-logo-cereja.png' : '/jurisales-logo-branco.png'} alt="Jurisales" style={{ height: 32 }} />
        <span className="text-[13px] font-semibold tracking-widest uppercase" style={{ color: claro ? APAGADO : '#77777F' }}>jurisales.com.br</span>
      </div>
    </div>
  )
}

function Rotulo({ children, claro }) {
  return (
    <motion.div {...sobe()} className="flex items-center gap-3 mb-5">
      <span style={{ width: 36, height: 4, borderRadius: 4, background: CEREJA }} />
      <span className="text-[15px] font-bold uppercase tracking-[0.2em]" style={{ color: claro ? CEREJA : ROSA }}>{children}</span>
    </motion.div>
  )
}

function Titulo({ children, tamanho = 54 }) {
  return (
    <motion.h2 {...sobe(0.05)} className="font-extrabold"
      style={{ fontSize: tamanho, lineHeight: 1.08, letterSpacing: '-1.5px' }}>
      {children}
    </motion.h2>
  )
}

const Destaque = ({ children }) => <span style={{ color: CEREJA }}>{children}</span>

function modo(id, C) {
  return function Slide({ mode }) {
    return mode === 'roteiro' ? <Roteiro id={id} /> : <C />
  }
}

function Capa() {
  return (
    <div className="h-full relative overflow-hidden flex flex-col justify-center px-24"
      style={{ ...FONTE, color: BRANCO, background: `radial-gradient(circle at 92% 8%, ${CEREJA}38 0, transparent 42%), ${GRAFITE}` }}>
      <motion.img {...sobe()} src="/jurisales-logo-branco.png" alt="Jurisales" style={{ height: 120, width: 'auto', alignSelf: 'flex-start' }} />
      <motion.h1 {...sobe(0.15)} className="font-extrabold mt-14"
        style={{ fontSize: 64, lineHeight: 1.05, letterSpacing: '-2px', maxWidth: 980 }}>
        Quanto custa para o seu escritório <Destaque>depender de indicação?</Destaque>
      </motion.h1>
      <motion.p {...sobe(0.3)} className="mt-6 text-[24px]" style={{ color: CINZA, maxWidth: 820 }}>
        Uma conversa de 20 minutos sobre de onde vêm os seus clientes e quanto cada um custa.
      </motion.p>
    </div>
  )
}

function Situacao() {
  const itens = [
    { n: '01', t: 'Indicação', d: 'De onde vieram os últimos cinco clientes que fecharam com você?' },
    { n: '02', t: 'Anúncios', d: 'Você anuncia hoje? Sozinho ou com agência? Quanto investe por mês?' },
    { n: '03', t: 'Atendimento', d: 'Quando chega um contato novo no WhatsApp, quem responde e em quanto tempo?' },
  ]
  return (
    <Tela claro>
      <Rotulo claro>Antes de tudo, me conta</Rotulo>
      <Titulo>Como o seu escritório <Destaque>consegue cliente</Destaque> hoje?</Titulo>
      <div className="grid grid-cols-3 gap-6 mt-12">
        {itens.map((it, i) => (
          <motion.div key={it.n} {...sobe(0.15 + i * 0.1)} className="rounded-2xl p-8" style={{ background: ROSA }}>
            <div className="text-[15px] font-extrabold" style={{ color: CEREJA }}>{it.n}</div>
            <div className="text-[30px] font-extrabold mt-2">{it.t}</div>
            <p className="text-[20px] leading-relaxed mt-3" style={{ color: TEXTO }}>{it.d}</p>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Indicacao() {
  const meses = [['Jan', 7], ['Fev', 2], ['Mar', 9], ['Abr', 1], ['Mai', 0], ['Jun', 6], ['Jul', 3], ['Ago', 8], ['Set', 1]]
  return (
    <Tela>
      <Rotulo>Dor 1 · Imprevisibilidade</Rotulo>
      <Titulo>Mês cheio, mês vazio. <Destaque>E você não escolhe qual.</Destaque></Titulo>
      <div className="flex items-end gap-5 mt-12" style={{ height: 250 }}>
        {meses.map(([m, v], i) => (
          <div key={m} className="flex-1 flex flex-col items-center justify-end h-full gap-3">
            <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(v, 0.3) * 10}%` }}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.5 }}
              className="w-full rounded-t-xl" style={{ background: v <= 2 ? CEREJA : '#3A3A42' }} />
            <span className="text-[17px] font-semibold" style={{ color: v <= 2 ? ROSA : APAGADO }}>{m}</span>
          </div>
        ))}
      </div>
      <motion.p {...sobe(0.8)} className="text-[22px] mt-8" style={{ color: CINZA }}>
        Quem depende só de indicação não planeja contratação, não planeja investimento e não planeja férias.
      </motion.p>
    </Tela>
  )
}

function Relatorio() {
  const linhas = [['Impressões', '48.300'], ['Cliques', '1.240'], ['CTR', '2,6%'], ['Custo por clique', 'R$ 1,85'], ['Alcance', '21.700']]
  return (
    <Tela claro>
      <Rotulo claro>Dor 2 · Crescer no escuro</Rotulo>
      <div className="flex items-center gap-14">
        <div style={{ width: 520 }}>
          <Titulo tamanho={46}>Tem tudo no relatório. <Destaque>Menos o que importa.</Destaque></Titulo>
          <motion.p {...sobe(0.15)} className="text-[21px] leading-relaxed mt-6" style={{ color: TEXTO }}>
            Clique não paga aluguel. Contrato paga. E é justamente a coluna de contratos que nunca aparece.
          </motion.p>
        </div>
        <motion.div {...sobe(0.25)} className="flex-1 rounded-2xl overflow-hidden" style={{ border: `2px solid ${CINZA}` }}>
          <div className="px-7 py-4 text-[14px] font-bold uppercase tracking-widest" style={{ background: CINZA, color: TEXTO }}>Relatório mensal de anúncios</div>
          {linhas.map(([k, v]) => (
            <div key={k} className="flex justify-between px-7 py-3 text-[20px]" style={{ borderTop: `1px solid ${CINZA}` }}>
              <span style={{ color: TEXTO }}>{k}</span><span className="font-bold">{v}</span>
            </div>
          ))}
          <div className="flex justify-between px-7 py-4 text-[22px] font-extrabold" style={{ background: ROSA, borderTop: `2px dashed ${CEREJA}` }}>
            <span style={{ color: CEREJA }}>Contratos fechados</span><span style={{ color: CEREJA }}>?</span>
          </div>
          <div className="flex justify-between px-7 py-4 text-[22px] font-extrabold" style={{ background: ROSA }}>
            <span style={{ color: CEREJA }}>Custo por contrato</span><span style={{ color: CEREJA }}>?</span>
          </div>
        </motion.div>
      </div>
    </Tela>
  )
}

function Whatsapp() {
  const msgs = [
    { de: 'lead', h: '14:02', t: 'Boa tarde, vi o anúncio. Preciso de ajuda com um divórcio, vocês atendem?' },
    { de: 'adv', h: '19:47', t: 'Boa noite! Atendemos sim, podemos agendar uma conversa?' },
    { de: 'lead', h: '19:52', t: 'Obrigado, mas já fechei com outro escritório que me respondeu na hora.' },
  ]
  return (
    <Tela>
      <Rotulo>Dor 3 · O contato que você pagou e perdeu</Rotulo>
      <div className="flex items-center gap-14">
        <div style={{ width: 500 }}>
          <Titulo tamanho={46}>O anúncio funcionou. <Destaque>O cliente foi para outro.</Destaque></Titulo>
          <motion.p {...sobe(0.15)} className="text-[21px] leading-relaxed mt-6" style={{ color: CINZA }}>
            Ninguém te avisa quantas conversas terminam assim. Elas simplesmente somem do WhatsApp.
          </motion.p>
          <motion.div {...sobe(0.3)} className="mt-8 flex items-center gap-5">
            <span className="text-[64px] font-extrabold" style={{ color: CEREJA, letterSpacing: '-3px', lineHeight: 1 }}>74%</span>
            <span className="text-[17px] leading-snug" style={{ color: CINZA }}>da perda no funil do escritório piloto estava no atendimento, não no anúncio.</span>
          </motion.div>
        </div>
        <motion.div {...sobe(0.25)} className="flex-1 rounded-3xl p-6 flex flex-col gap-3" style={{ background: CARTAO }}>
          {msgs.map((m, i) => (
            <motion.div key={i} {...sobe(0.4 + i * 0.35)} className={`max-w-[85%] rounded-2xl px-5 py-3 ${m.de === 'adv' ? 'self-end' : 'self-start'}`}
              style={{ background: m.de === 'adv' ? '#3A3A42' : BRANCO, color: m.de === 'adv' ? BRANCO : GRAFITE }}>
              <div className="text-[18px] leading-snug">{m.t}</div>
              <div className="text-[13px] mt-1 text-right font-bold" style={{ color: m.h === '19:47' ? CEREJA : APAGADO }}>{m.h}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </Tela>
  )
}


function Passo({ rotulo, valor, menos, mais }) {
  return (
    <div className="rounded-2xl p-6 flex-1" style={{ background: CARTAO }}>
      <div className="text-[16px] font-semibold" style={{ color: CINZA }}>{rotulo}</div>
      <div className="flex items-center justify-between mt-3">
        <button onClick={menos} className="w-12 h-12 rounded-xl text-[28px] font-bold" style={{ background: '#3A3A42', color: BRANCO }}>−</button>
        <span className="text-[38px] font-extrabold">{valor}</span>
        <button onClick={mais} className="w-12 h-12 rounded-xl text-[28px] font-bold" style={{ background: CEREJA, color: BRANCO }}>+</button>
      </div>
    </div>
  )
}

function Calculadora() {
  const [honorario, setHonorario] = useState(3000)
  const [perdidos, setPerdidos] = useState(2)
  const anual = honorario * perdidos * 12
  return (
    <Tela>
      <Rotulo>Implicação · faça a conta com os seus números</Rotulo>
      <Titulo tamanho={46}>Quanto custa, por ano, <Destaque>não enxergar o funil?</Destaque></Titulo>
      <div className="flex gap-5 mt-10">
        <Passo rotulo="Valor médio de um contrato" valor={real(honorario)}
          menos={() => setHonorario(v => Math.max(500, v - 500))} mais={() => setHonorario(v => v + 500)} />
        <Passo rotulo="Clientes que se perdem por mês" valor={perdidos}
          menos={() => setPerdidos(v => Math.max(1, v - 1))} mais={() => setPerdidos(v => v + 1)} />
        <div className="rounded-2xl p-6 flex-[1.3] flex flex-col justify-center" style={{ background: CEREJA }}>
          <div className="text-[16px] font-semibold" style={{ color: ROSA }}>Saindo pela porta em 12 meses</div>
          <motion.div key={anual} initial={{ scale: 0.9, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }}
            className="text-[56px] font-extrabold mt-1" style={{ letterSpacing: '-2px' }}>{real(anual)}</motion.div>
        </div>
      </div>
      <motion.p {...sobe(0.3)} className="text-[14px] mt-6" style={{ color: APAGADO }}>
        Simulação com os números informados pelo próprio escritório. Não é previsão de resultado.
      </motion.p>
    </Tela>
  )
}

function Inimigo() {
  const linhas = [
    ['Cobra pela atividade: posts, cliques, alcance', 'Precisa saber quanto custou cada contrato'],
    ['Quer a conta de anúncios no nome dela', 'Precisa que a conta e o histórico sejam seus'],
    ['Muda a campanha sem te consultar', 'Precisa aprovar cada mudança antes'],
    ['Relatório bonito no fim do mês', 'Precisa saber hoje o que está travando'],
  ]
  return (
    <Tela claro>
      <Rotulo claro>O verdadeiro problema</Rotulo>
      <Titulo tamanho={46}>Não é culpa sua. <Destaque>O modelo foi feito para você não enxergar.</Destaque></Titulo>
      <motion.div {...sobe(0.2)} className="mt-9 rounded-2xl overflow-hidden" style={{ border: `2px solid ${CINZA}` }}>
        <div className="grid grid-cols-2 text-[15px] font-extrabold uppercase tracking-widest">
          <div className="px-7 py-4" style={{ background: CINZA, color: TEXTO }}>O modelo tradicional de agência</div>
          <div className="px-7 py-4" style={{ background: CEREJA, color: BRANCO }}>O que o escritório precisa</div>
        </div>
        {linhas.map(([a, b]) => (
          <div key={a} className="grid grid-cols-2 text-[19px]" style={{ borderTop: `1px solid ${CINZA}` }}>
            <div className="px-7 py-4" style={{ color: TEXTO }}>✕ {a}</div>
            <div className="px-7 py-4 font-semibold" style={{ background: ROSA }}>✓ {b}</div>
          </div>
        ))}
      </motion.div>
    </Tela>
  )
}


function Necessidade() {
  const crit = [
    { n: '1', t: 'Ver o custo de cada contrato', d: 'Não de cada clique. De cada cliente que assinou.' },
    { n: '2', t: 'Não perder contato no caminho', d: 'Cada lead com fase, origem e próximo passo.' },
    { n: '3', t: 'Estar no comando', d: 'Conta no seu nome e nenhuma mudança sem a sua aprovação.' },
  ]
  return (
    <div className="h-full flex flex-col justify-center px-20" style={{ ...FONTE, background: CEREJA, color: BRANCO }}>
      <motion.p {...sobe()} className="text-[16px] font-bold uppercase tracking-[0.2em]" style={{ color: ROSA }}>A pergunta</motion.p>
      <motion.h2 {...sobe(0.1)} className="font-extrabold mt-4" style={{ fontSize: 50, lineHeight: 1.08, letterSpacing: '-1.5px', maxWidth: 1080 }}>
        E se você soubesse, todo mês, quanto custou cada contrato e onde os contatos param?
      </motion.h2>
      <motion.p {...sobe(0.3)} className="text-[18px] font-semibold mt-10" style={{ color: ROSA }}>Qualquer solução que você escolher precisa ter:</motion.p>
      <div className="grid grid-cols-3 gap-5 mt-4">
        {crit.map((c, i) => (
          <motion.div key={c.n} {...sobe(0.4 + i * 0.1)} className="rounded-2xl p-6" style={{ background: 'rgba(0,0,0,0.22)' }}>
            <div className="text-[22px] font-extrabold">{c.n}. {c.t}</div>
            <p className="text-[17px] leading-relaxed mt-2" style={{ color: ROSA }}>{c.d}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function Produto() {
  const fases = ['Anúncio', 'Lead', 'Qualificado', 'Consulta', 'Contrato']
  const mods = ['Google Ads integrado', 'CRM com as fases', 'Custo por contrato', 'Relatório de buscas', 'Metas e insights', 'Checagem OAB']
  return (
    <Tela claro>
      <Rotulo claro>A solução</Rotulo>
      <Titulo>Do lead ao cliente, <Destaque>em um só lugar</Destaque>.</Titulo>
      <motion.p {...sobe(0.12)} className="text-[21px] mt-4" style={{ color: TEXTO, maxWidth: 940 }}>
        Cada contato entra com a origem dele. Quando vira contrato, o sistema sabe de onde veio e quanto custou.
      </motion.p>
      <div className="flex items-center gap-3 mt-10">
        {fases.map((f, i) => (
          <motion.div key={f} {...sobe(0.2 + i * 0.08)} className="flex items-center gap-3 flex-1">
            <div className="flex-1 rounded-2xl py-5 text-center text-[22px] font-extrabold"
              style={{ background: i === fases.length - 1 ? CEREJA : ROSA, color: i === fases.length - 1 ? BRANCO : GRAFITE }}>{f}</div>
            {i < fases.length - 1 && <span className="text-[26px] font-bold" style={{ color: CEREJA }}>›</span>}
          </motion.div>
        ))}
      </div>
      <motion.div {...sobe(0.65)} className="flex gap-2 mt-8">
        {mods.map(m => (
          <span key={m} className="px-3 py-2 rounded-full text-[14px] font-semibold whitespace-nowrap" style={{ border: `2px solid ${CINZA}` }}>
            <span style={{ color: CEREJA }}>✓ </span>{m}
          </span>
        ))}
      </motion.div>
    </Tela>
  )
}

function Controle() {
  const itens = [
    { t: 'A conta é sua', d: 'A conta de anúncios fica no nome do advogado, com todo o histórico.' },
    { t: 'Nada muda sem você', d: 'O sistema sugere. Nenhuma alteração de campanha sem a sua confirmação.' },
    { t: 'Cobrança intocada', d: 'Nunca altera cartão, forma de pagamento ou cobrança do Google.' },
  ]
  return (
    <Tela>
      <Rotulo>Você no comando</Rotulo>
      <Titulo tamanho={50}>O advogado decide. <Destaque>O sistema trabalha.</Destaque></Titulo>
      <div className="grid grid-cols-3 gap-5 mt-10">
        {itens.map((it, i) => (
          <motion.div key={it.t} {...sobe(0.12 + i * 0.08)} className="rounded-2xl p-7" style={{ background: CARTAO }}>
            <div className="text-[25px] font-extrabold">{it.t}</div>
            <p className="text-[18px] leading-relaxed mt-2" style={{ color: CINZA }}>{it.d}</p>
          </motion.div>
        ))}
      </div>
      <motion.div {...sobe(0.45)} className="rounded-2xl px-8 py-5 mt-5 flex items-center justify-between gap-8" style={{ background: CEREJA }}>
        <span className="text-[26px] font-extrabold whitespace-nowrap">Não prometemos clientes.</span>
        <span className="text-[18px]" style={{ color: ROSA }}>Textos checados pelo Provimento 205. Mostramos de onde os clientes vêm e quanto custam.</span>
      </motion.div>
    </Tela>
  )
}

function Ancora() {
  const barras = [
    { t: 'Um contrato médio de honorários', v: 'R$ 3.000', w: 100, cor: '#3A3A42' },
    { t: 'Agência de marketing jurídico (faixa comum)', v: 'R$ 1.500 a 3.000/mês', w: 75, cor: '#3A3A42' },
    { t: 'Jurisales Profissional', v: '12x de R$ 497', w: 16.5, cor: CEREJA },
  ]
  return (
    <Tela>
      <Rotulo>Antes do preço, a régua</Rotulo>
      <Titulo tamanho={46}>Compare com o que você perde, <Destaque>não com zero.</Destaque></Titulo>
      <div className="flex flex-col gap-6 mt-12">
        {barras.map((b, i) => (
          <div key={b.t}>
            <div className="flex justify-between text-[19px] mb-2">
              <span style={{ color: CINZA }}>{b.t}</span>
              <span className="font-extrabold" style={{ color: b.cor === CEREJA ? ROSA : BRANCO }}>{b.v}</span>
            </div>
            <div className="h-10 rounded-xl" style={{ background: '#222226' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${b.w}%` }} transition={{ delay: 0.2 + i * 0.2, duration: 0.6 }}
                className="h-full rounded-xl" style={{ background: b.cor }} />
            </div>
          </div>
        ))}
      </div>
      <motion.p {...sobe(0.9)} className="text-[22px] mt-10 font-semibold">
        Um único contrato médio paga <Destaque>a implantação e 4 parcelas</Destaque> do plano Profissional.
      </motion.p>
      <motion.p {...sobe(1)} className="text-[14px] mt-2" style={{ color: APAGADO }}>
        Valores de referência. Use o valor de contrato que o cliente informou na calculadora.
      </motion.p>
    </Tela>
  )
}

const PLANOS = [
  { nome: 'Essencial', preco: 347, para: 'Começando a receber clientes pela internet' },
  { nome: 'Profissional', preco: 497, para: 'Já anuncia e quer crescer com método', destaque: true },
  { nome: 'Avançado', preco: 897, para: 'Quer um especialista olhando junto' },
]

const ENTREGAS = [
  { grupo: 'Sistema' },
  { t: 'CRM com as fases e custo por contrato', v: ['✓', '✓', '✓'] },
  { t: 'Google Ads integrado e relatório de buscas', v: ['✓', '✓', '✓'] },
  { t: 'Metas, insights e checagem OAB', v: ['✓', '✓', '✓'] },
  { grupo: 'Inteligência por mês' },
  { t: 'Perguntas à inteligência', v: ['50', '200', '400'] },
  { t: 'Planos de campanha', v: ['5', '20', '40'] },
  { grupo: 'Acompanhamento' },
  { t: 'Suporte pelo WhatsApp', v: ['Padrão', 'Prioritário', 'Prioritário'] },
  { t: 'Reunião mensal com especialista', v: ['—', '—', '30 min'] },
]

function Entregas() {
  return (
    <Tela claro>
      <Rotulo claro>O que cada plano entrega</Rotulo>
      <motion.div {...sobe(0.1)} className="rounded-2xl overflow-hidden" style={{ border: `2px solid ${CINZA}` }}>
        <div className="grid" style={{ gridTemplateColumns: '1.9fr 1fr 1fr 1fr' }}>
          <div className="px-6 py-4" style={{ background: CINZA }} />
          {PLANOS.map(p => (
            <div key={p.nome} className="px-5 py-3 text-center" style={{ background: p.destaque ? GRAFITE : CINZA, color: p.destaque ? BRANCO : GRAFITE }}>
              <div className="text-[21px] font-extrabold">{p.nome}</div>
              <div className="text-[13px] mt-0.5" style={{ color: p.destaque ? CINZA : TEXTO }}>{p.para}</div>
            </div>
          ))}
        </div>
        {ENTREGAS.map(e => e.grupo ? (
          <div key={e.grupo} className="px-6 py-1.5 text-[12px] font-extrabold uppercase tracking-widest" style={{ background: ROSA, color: CEREJA }}>{e.grupo}</div>
        ) : (
          <div key={e.t} className="grid items-center" style={{ gridTemplateColumns: '1.9fr 1fr 1fr 1fr', borderTop: `1px solid ${CINZA}` }}>
            <div className="px-6 py-2 text-[17px]" style={{ color: TEXTO }}>{e.t}</div>
            {e.v.map((v, j) => (
              <div key={j} className="px-5 py-2 text-center text-[18px] font-bold"
                style={{ color: v === '✓' ? CEREJA : v === '—' ? APAGADO : GRAFITE, background: PLANOS[j].destaque ? '#F6F6F8' : 'transparent' }}>{v}</div>
            ))}
          </div>
        ))}
      </motion.div>
    </Tela>
  )
}

function Investimento() {
  const setup = ['Conexão e revisão da conta do Google Ads', 'CRM configurado com as áreas e fases do escritório', 'Primeira campanha estruturada, aprovada por você', 'Treinamento da equipe para o dia a dia']
  return (
    <Tela>
      <Rotulo>Investimento</Rotulo>
      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 1.3fr' }}>
        <motion.div {...sobe(0.1)} className="rounded-2xl p-8 flex flex-col" style={{ background: CARTAO }}>
          <div className="text-[14px] font-bold uppercase tracking-widest" style={{ color: ROSA }}>1 · Implantação</div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-[20px] font-bold">R$</span>
            <span className="text-[60px] font-extrabold" style={{ letterSpacing: '-2px' }}>997</span>
          </div>
          <div className="text-[16px]" style={{ color: CINZA }}>pagamento único</div>
          <div className="flex flex-col gap-2.5 mt-6">
            {setup.map(s => (
              <div key={s} className="flex gap-2 text-[17px] leading-snug"><span style={{ color: CEREJA }}>✓</span><span>{s}</span></div>
            ))}
          </div>
        </motion.div>
        <motion.div {...sobe(0.2)} className="flex flex-col gap-4">
          <div className="text-[14px] font-bold uppercase tracking-widest" style={{ color: ROSA }}>2 · Plano</div>
          {PLANOS.map(p => (
            <div key={p.nome} className="rounded-2xl px-7 py-4 flex items-center justify-between"
              style={{ background: p.destaque ? CEREJA : CARTAO }}>
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-[24px] font-extrabold">{p.nome}</span>
                  {p.destaque && <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ background: BRANCO, color: CEREJA }}>Recomendado</span>}
                </div>
                <div className="text-[15px] mt-1" style={{ color: p.destaque ? ROSA : CINZA }}>
                  Valor do plano: {real(p.preco * 12)}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[18px] font-bold">12x de R$ </span>
                <span className="text-[44px] font-extrabold" style={{ letterSpacing: '-1.5px' }}>{p.preco}</span>
              </div>
            </div>
          ))}
          <div className="text-[15px]" style={{ color: APAGADO }}>A verba de anúncio é paga direto ao Google, fora do plano.</div>
        </motion.div>
      </div>
    </Tela>
  )
}

function Objecoes() {
  const obj = [
    { o: '"Já tenho agência."', r: 'Dá para usar junto. A Jurisales mostra quanto cada contrato custou, com ou sem agência.' },
    { o: '"Não tenho tempo para mais um sistema."', r: 'O dia a dia é registrar o contato e mudar a fase. O resto o sistema calcula.' },
    { o: '"Marketing de advogado é proibido."', r: 'Publicidade informativa é permitida pelo Provimento 205. Os textos passam por checagem.' },
    { o: '"Isso garante cliente?"', r: 'Não. Mostra de onde os clientes vêm, quanto custam e onde se perdem.' },
    { o: '"Está caro."', r: 'Volte à conta que você fez: o que custa um ano sem enxergar o funil? Um contrato paga a implantação e meses de plano.' },
    { o: '"Vou pensar."', r: 'O que exatamente você quer pensar? Se for o preço ou o tempo, a gente resolve agora.' },
  ]
  return (
    <Tela claro>
      <Rotulo claro>Objeções frequentes</Rotulo>
      <div className="flex flex-col gap-2.5 mt-1">
        {obj.map((x, i) => (
          <motion.div key={x.o} {...sobe(0.08 + i * 0.06)} className="grid gap-6 rounded-2xl px-7 py-3.5"
            style={{ gridTemplateColumns: '390px 1fr', background: ROSA, borderLeft: `4px solid ${CEREJA}` }}>
            <span className="text-[20px] font-extrabold" style={{ color: CEREJA }}>{x.o}</span>
            <span className="text-[18px] leading-snug" style={{ color: TEXTO }}>{x.r}</span>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}


function Cta() {
  const passos = ['Escolher o plano', 'Agendar a implantação', 'Aprovar a primeira campanha']
  return (
    <div className="h-full relative overflow-hidden flex flex-col items-center justify-center text-center px-24"
      style={{ ...FONTE, color: BRANCO, background: `radial-gradient(circle at 50% 50%, ${CEREJA}30 0, transparent 55%), ${GRAFITE}` }}>
      <motion.img {...sobe()} src="/jurisales-logo-branco.png" alt="Jurisales" style={{ height: 76, width: 'auto' }} />
      <motion.h2 {...sobe(0.15)} className="font-extrabold mt-10" style={{ fontSize: 54, lineHeight: 1.08, letterSpacing: '-2px', maxWidth: 1000 }}>
        Comece a enxergar <Destaque>quanto custa cada cliente</Destaque> do seu escritório.
      </motion.h2>
      <div className="flex gap-4 mt-12">
        {passos.map((p, i) => (
          <motion.div key={p} {...sobe(0.3 + i * 0.1)} className="rounded-2xl px-6 py-4 flex items-center gap-3" style={{ background: CARTAO }}>
            <span className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold" style={{ background: CEREJA }}>{i + 1}</span>
            <span className="text-[20px] font-semibold">{p}</span>
          </motion.div>
        ))}
      </div>
      <motion.p {...sobe(0.6)} className="mt-10 text-[20px] font-semibold" style={{ color: CINZA }}>jurisales.com.br</motion.p>
    </div>
  )
}

export const JURISALES_PITCH_SLIDES = [
  { id: 'js01', label: 'Capa', C: modo('capa', Capa) },
  { id: 'js02', label: 'S · Situação', C: modo('situacao', Situacao) },
  { id: 'js03', label: 'P · Indicação', C: modo('indicacao', Indicacao) },
  { id: 'js04', label: 'P · Relatório', C: modo('relatorio', Relatorio) },
  { id: 'js05', label: 'P · WhatsApp', C: modo('whatsapp', Whatsapp) },
  { id: 'js06', label: 'I · Calculadora', C: modo('calculadora', Calculadora) },
  { id: 'js07', label: 'I · Inimigo', C: modo('inimigo', Inimigo) },
  { id: 'js08', label: 'N · Necessidade', C: modo('necessidade', Necessidade) },
  { id: 'js09', label: 'Solução', C: modo('produto', Produto) },
  { id: 'js10', label: 'Controle', C: modo('controle', Controle) },
  { id: 'js11', label: 'Ancoragem', C: modo('ancora', Ancora) },
  { id: 'js12', label: 'Entregas', C: modo('entregas', Entregas) },
  { id: 'js13', label: 'Investimento', C: modo('investimento', Investimento) },
  { id: 'js14', label: 'Objeções', C: modo('objecoes', Objecoes) },
  { id: 'js15', label: 'Fechamento', C: modo('cta', Cta) },
]
