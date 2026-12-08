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
    etapa: 'Abertura', tempo: '2 min', foco: 'Pedir permissão e fazer ele contar como capta hoje',
    falas: [
      '"Antes de eu mostrar qualquer coisa, posso te fazer três perguntas sobre como o escritório consegue cliente hoje?"',
      '"De onde vieram os últimos cinco clientes? Você anuncia hoje? Quem responde o WhatsApp quando chega contato novo?"',
    ],
    exec: ['Anote as respostas com as palavras dele. Você vai devolvê-las no fechamento.', 'Confirme quem decide. Se houver sócio, traga para a conversa agora.'],
  },
  dores: {
    etapa: 'Problema', tempo: '3 min', foco: 'Ele admitir que não tem o número que importa',
    falas: [
      '"Quanto custou o último cliente que veio de anúncio?"',
      '"Quantos contatos chegaram no mês passado e não viraram consulta?"',
      '"No escritório piloto, a maior parte da perda estava no atendimento, não no anúncio."',
    ],
    exec: ['Se ele não souber responder, fique em silêncio. Não salve ele da pergunta.', 'Os 74% são de um escritório. Nunca apresente como média de mercado.'],
  },
  calculadora: {
    etapa: 'Implicação', tempo: '3 min', foco: 'Ele mesmo calcula o tamanho da dor',
    falas: [
      '"Quanto vale, em média, um contrato no seu escritório?"',
      '"Quantos clientes você acha que se perdem por mês? Seja conservador."',
      '"Não sou eu dizendo. São os seus números."',
    ],
    exec: ['Use os botões com os números que ELE disser. Depois do total, fique em silêncio.', 'Guarde esse valor: ele volta na ancoragem e em qualquer objeção de preço.'],
  },
  inimigo: {
    etapa: 'Inimigo em comum', tempo: '2 min', foco: 'Ele deixa de se culpar e muda de lado',
    falas: [
      '"Não é culpa sua. O modelo tradicional cobra pela atividade, não pelo resultado do escritório."',
      '"Quanto menos você enxerga, mais você depende de quem enxerga por você."',
      '"Qual dessas linhas você já viveu?"',
    ],
    exec: ['O inimigo é o modelo, nunca uma agência pelo nome nem a agência dele.', 'Se ele contar uma história de agência, deixe contar inteira. É o momento mais forte da venda.'],
  },
  necessidade: {
    etapa: 'Necessidade', tempo: '2 min', foco: 'Ele diz o que quer e concorda com os critérios',
    falas: [
      '"Se você soubesse, todo mês, quanto custou cada contrato e onde os contatos param, o que mudaria?"',
      '"Qualquer solução que você escolher, comigo ou não, precisa ter essas três coisas. Concorda?"',
    ],
    exec: ['Anote a resposta literal. É a frase que você repete no fechamento.', 'Só avance com um "sim" claro aos três critérios.'],
  },
  solucao: {
    etapa: 'Solução', tempo: '3 min', foco: 'Mostrar que cada critério está atendido',
    falas: [
      '"Critério 1: aqui você vê o custo de cada contrato. Critério 2: cada contato tem fase e próximo passo. Critério 3: a conta é sua e nada muda sem você."',
      '"E a gente não promete cliente. Prometer resultado é vedado ao advogado, e a gente respeita isso."',
    ],
    exec: ['Conecte cada ponto a um critério que ele aceitou. Se for ao vivo, abra o CRM agora.'],
  },
  ancora: {
    etapa: 'Valor', tempo: '2 min', foco: 'Comparar o preço com o que ele perde, não com zero',
    falas: [
      '"Antes do preço: se fizer sentido, tem algum outro motivo que te impediria de começar hoje?"',
      '"Você calculou que perde [valor da calculadora] por ano. Olha o que custa enxergar isso."',
    ],
    exec: ['A pergunta de compromisso vem ANTES do preço. Resolva qualquer objeção agora.'],
  },
  investimento: {
    etapa: 'Investimento', tempo: '3 min', foco: 'Indicar um plano e falar o preço com segurança',
    falas: [
      '"O sistema é o mesmo nos três. Muda quanto você usa a inteligência e quanto acompanhamento tem."',
      '"Pelo que você me contou, o [plano] faz sentido. Implantação única de R$ 997 e 12x de R$ [parcela]."',
    ],
    exec: ['Autônomo começando: Essencial. Já anuncia: Profissional. Quer alguém olhando junto: Avançado.', 'Fale o preço e pare de falar.'],
  },
  cta: {
    etapa: 'Fechamento', tempo: '2 min', foco: 'Sair com o plano escolhido e a implantação agendada',
    falas: [
      '"Você me disse que [frase dele na necessidade]. Qual plano faz mais sentido: o [indicado] ou o [outro]?"',
      'Objeções: "Já tenho agência" → dá para usar junto e ver o que ela entrega. "Está caro" → volte à calculadora. "Vou pensar" → "o que exatamente? Se for preço ou tempo, resolvemos agora."',
    ],
    exec: ['Dê duas opções, não uma pergunta de sim ou não.', 'Não termine sem a implantação marcada com dia e hora.'],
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
        <span className="text-[13px] font-semibold tracking-widest uppercase" style={{ color: claro ? TEXTO : APAGADO }}>jurisales.com.br</span>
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
const Destaque = ({ children, escuro }) => escuro
  ? <span style={{ color: BRANCO, background: CEREJA, padding: '0 0.16em', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
  : <span style={{ color: CEREJA }}>{children}</span>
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
        Quanto custa para o seu escritório <Destaque escuro>depender de indicação?</Destaque>
      </motion.h1>
      <motion.p {...sobe(0.3)} className="mt-6 text-[24px]" style={{ color: CINZA, maxWidth: 820 }}>
        Uma conversa de 20 minutos sobre de onde vêm os seus clientes e quanto cada um custa.
      </motion.p>
    </div>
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
      <Titulo tamanho={46}>Quanto custa, por ano, <Destaque escuro>não enxergar o funil?</Destaque></Titulo>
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
      <motion.p {...sobe(0.3)} className="text-[15px] mt-6" style={{ color: CINZA }}>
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
function Ancora() {
  const barras = [
    { t: 'Um contrato médio de honorários', v: 'R$ 3.000', w: 100, cor: '#3A3A42' },
    { t: 'Agência de marketing jurídico (faixa comum)', v: 'R$ 1.500 a 3.000/mês', w: 75, cor: '#3A3A42' },
    { t: 'Jurisales Profissional', v: '12x de R$ 497', w: 16.5, cor: CEREJA },
  ]
  return (
    <Tela>
      <Rotulo>Antes do preço, a régua</Rotulo>
      <Titulo tamanho={46}>Compare com o que você perde, <Destaque escuro>não com zero.</Destaque></Titulo>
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
        Um único contrato médio paga <Destaque escuro>a implantação e 4 parcelas</Destaque> do plano Profissional.
      </motion.p>
      <motion.p {...sobe(1)} className="text-[15px] mt-2" style={{ color: CINZA }}>
        Valores de referência. Use o valor de contrato que o cliente informou na calculadora.
      </motion.p>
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
        Comece a enxergar <Destaque escuro>quanto custa cada cliente</Destaque> do seu escritório.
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

function Dores() {
  const dores = [
    { n: '01', t: 'Indicação não tem calendário', d: 'Mês cheio, mês vazio. Você não escolhe quando o próximo cliente chega.' },
    { n: '02', t: 'Relatório sem contrato', d: 'Cliques, alcance e impressões. A coluna que paga o aluguel nunca aparece.' },
    { n: '03', t: 'Contato pago e perdido', d: 'O lead chamou às 14h, a resposta saiu às 19h. Ele já tinha fechado com outro.' },
  ]
  return (
    <Tela claro>
      <Rotulo claro>O que trava o escritório</Rotulo>
      <Titulo>Quase todo escritório cresce <Destaque>no escuro</Destaque>.</Titulo>
      <div className="grid grid-cols-3 gap-6 mt-10">
        {dores.map((x, i) => (
          <motion.div key={x.n} {...sobe(0.15 + i * 0.1)} className="rounded-2xl p-7" style={{ background: ROSA }}>
            <div className="text-[15px] font-extrabold" style={{ color: CEREJA }}>{x.n}</div>
            <div className="text-[26px] font-extrabold mt-2 leading-tight">{x.t}</div>
            <p className="text-[18px] leading-relaxed mt-3" style={{ color: TEXTO }}>{x.d}</p>
          </motion.div>
        ))}
      </div>
      <motion.div {...sobe(0.5)} className="flex items-center gap-5 mt-8">
        <span className="text-[56px] font-extrabold" style={{ color: CEREJA, letterSpacing: '-2px', lineHeight: 1 }}>74%</span>
        <span className="text-[18px] leading-snug" style={{ color: TEXTO, maxWidth: 640 }}>
          da perda no funil do escritório piloto estava no atendimento, não no anúncio.
          <span style={{ color: TEXTO, fontWeight: 600 }}> Dado de um escritório, não é média de mercado.</span>
        </span>
      </motion.div>
    </Tela>
  )
}

function Solucao() {
  const fases = ['Anúncio', 'Lead', 'Qualificado', 'Consulta', 'Contrato']
  const garantias = [
    { t: 'Custo de cada contrato', d: 'Não de cada clique. De cada cliente que assinou.' },
    { t: 'Nenhum contato perdido', d: 'Cada lead com origem, fase e próximo passo.' },
    { t: 'Você no comando', d: 'Conta no seu nome e nada muda sem a sua confirmação.' },
  ]
  return (
    <Tela claro>
      <Rotulo claro>A solução</Rotulo>
      <Titulo tamanho={50}>Do lead ao cliente, <Destaque>em um só lugar</Destaque>.</Titulo>
      <div className="flex items-center gap-3 mt-9">
        {fases.map((f, i) => (
          <motion.div key={f} {...sobe(0.15 + i * 0.07)} className="flex items-center gap-3 flex-1">
            <div className="flex-1 rounded-2xl py-4 text-center text-[21px] font-extrabold"
              style={{ background: i === fases.length - 1 ? CEREJA : ROSA, color: i === fases.length - 1 ? BRANCO : GRAFITE }}>{f}</div>
            {i < fases.length - 1 && <span className="text-[24px] font-bold" style={{ color: CEREJA }}>›</span>}
          </motion.div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-5 mt-6">
        {garantias.map((g, i) => (
          <motion.div key={g.t} {...sobe(0.5 + i * 0.1)} className="rounded-2xl p-6" style={{ border: `2px solid ${CINZA}` }}>
            <div className="text-[14px] font-extrabold" style={{ color: CEREJA }}>CRITÉRIO {i + 1} ✓</div>
            <div className="text-[23px] font-extrabold mt-1">{g.t}</div>
            <p className="text-[17px] leading-relaxed mt-1" style={{ color: TEXTO }}>{g.d}</p>
          </motion.div>
        ))}
      </div>
      <motion.p {...sobe(0.85)} className="text-[17px] mt-5 font-semibold" style={{ color: TEXTO }}>
        <span style={{ color: CEREJA }}>Não prometemos clientes.</span> Textos checados pelo Provimento 205. Mostramos de onde os clientes vêm e quanto custam.
      </motion.p>
    </Tela>
  )
}

const PLANOS = [
  { nome: 'Essencial', preco: 347, para: 'Começando a receber clientes pela internet', itens: ['Sistema completo', '50 perguntas e 5 planos de campanha/mês', 'Suporte pelo WhatsApp'] },
  { nome: 'Profissional', preco: 497, para: 'Já anuncia e quer crescer com método', destaque: true, itens: ['Sistema completo', '200 perguntas e 20 planos de campanha/mês', 'Suporte prioritário'] },
  { nome: 'Avançado', preco: 897, para: 'Quer um especialista olhando junto', itens: ['Sistema completo', '400 perguntas e 40 planos de campanha/mês', 'Reunião mensal de 30 min com especialista'] },
]

function Investimento() {
  const setup = ['Google Ads conectado e revisado', 'CRM com as áreas e fases do escritório', 'Primeira campanha estruturada', 'Equipe treinada']
  return (
    <Tela claro>
      <Rotulo claro>Investimento</Rotulo>
      <motion.div {...sobe(0.05)} className="rounded-2xl px-7 py-5 flex items-center gap-8" style={{ background: GRAFITE, color: BRANCO }}>
        <div className="flex-shrink-0">
          <div className="text-[13px] font-bold uppercase tracking-widest" style={{ color: ROSA }}>Implantação · pagamento único</div>
          <div className="text-[40px] font-extrabold" style={{ letterSpacing: '-1.5px' }}>R$ 997</div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 flex-1">
          {setup.map(s => (
            <div key={s} className="flex gap-2 text-[16px]"><span style={{ color: CEREJA }}>✓</span><span>{s}</span></div>
          ))}
        </div>
      </motion.div>
      <div className="grid grid-cols-3 gap-5 mt-5">
        {PLANOS.map((p, i) => (
          <motion.div key={p.nome} {...sobe(0.15 + i * 0.1)} className="rounded-2xl p-6 flex flex-col"
            style={{ background: p.destaque ? CEREJA : BRANCO, color: p.destaque ? BRANCO : GRAFITE, border: `2px solid ${p.destaque ? CEREJA : CINZA}` }}>
            <div className="flex items-center gap-2">
              <span className="text-[24px] font-extrabold">{p.nome}</span>
              {p.destaque && <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-1 rounded-full" style={{ background: BRANCO, color: CEREJA }}>Recomendado</span>}
            </div>
            <div className="text-[14px] mt-1" style={{ color: p.destaque ? ROSA : TEXTO }}>{p.para}</div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-[17px] font-bold">12x de R$</span>
              <span className="text-[46px] font-extrabold" style={{ letterSpacing: '-2px', color: p.destaque ? BRANCO : CEREJA }}>{p.preco}</span>
            </div>
            <div className="text-[14px] font-semibold" style={{ color: p.destaque ? ROSA : TEXTO }}>Valor do plano: {real(p.preco * 12)}</div>
            <div className="flex flex-col gap-1.5 mt-4">
              {p.itens.map(it => (
                <div key={it} className="flex gap-2 text-[15px] leading-snug">
                  <span style={{ color: p.destaque ? BRANCO : CEREJA }}>✓</span><span>{it}</span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
      <motion.p {...sobe(0.5)} className="text-[15px] mt-4 text-center" style={{ color: TEXTO }}>
        A verba de anúncio é paga direto ao Google, fora do plano.
      </motion.p>
    </Tela>
  )
}

export const JURISALES_PITCH_SLIDES = [
  { id: 'js01', label: 'Capa', C: modo('capa', Capa) },
  { id: 'js02', label: 'Dores', C: modo('dores', Dores) },
  { id: 'js03', label: 'Calculadora', C: modo('calculadora', Calculadora) },
  { id: 'js04', label: 'Inimigo comum', C: modo('inimigo', Inimigo) },
  { id: 'js05', label: 'Necessidade', C: modo('necessidade', Necessidade) },
  { id: 'js06', label: 'Solução', C: modo('solucao', Solucao) },
  { id: 'js07', label: 'Valor', C: modo('ancora', Ancora) },
  { id: 'js08', label: 'Investimento', C: modo('investimento', Investimento) },
  { id: 'js09', label: 'Fechamento', C: modo('cta', Cta) },
]
