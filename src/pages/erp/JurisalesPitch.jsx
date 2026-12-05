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
    etapa: 'Abertura', tempo: '1 min', foco: 'Pedir permissão para perguntar e combinar a regra do jogo',
    falas: [
      '"Antes de eu mostrar qualquer coisa, posso te fazer algumas perguntas sobre como o escritório consegue cliente hoje?"',
      '"Combinado o seguinte: se no fim não fizer sentido para você, eu mesmo te falo. Pode ser?"',
    ],
    exec: ['Confirme quem decide. Se houver sócio, traga para a conversa agora, não depois.', 'Deixe esta tela parada enquanto pergunta. O produto só aparece no slide 11.'],
  },
  situacao: {
    etapa: 'S · Situação', tempo: '3 min', foco: 'Ele fala, você anota com as palavras dele',
    falas: [
      '"De onde vieram os últimos cinco clientes que fecharam com você?"',
      '"Você já anunciou no Google ou no Instagram? Sozinho ou com agência? Quanto investe por mês?"',
      '"Quando chega um contato novo no WhatsApp, quem responde e em quanto tempo?"',
    ],
    exec: ['Anote as respostas literais. Você vai devolvê-las no fechamento.', 'Não comente nem corrija nada aqui. Situação é coleta, não diagnóstico.'],
  },
  indicacao: {
    etapa: 'P · Problema', tempo: '2 min', foco: 'A dor da imprevisibilidade',
    falas: [
      '"Como foram os últimos três meses? Teve mês cheio e mês parado?"',
      '"Quando entra um mês fraco, o que você faz para trazer cliente?"',
      '"Indicação é o melhor cliente que existe. O problema é que você não escolhe quando ela chega."',
    ],
    exec: ['Se ele disser "graças a Deus nunca falta cliente", pergunte quanto quer crescer em 12 meses e de onde virá esse crescimento.'],
  },
  relatorio: {
    etapa: 'P · Problema + inimigo', tempo: '2 min', foco: 'Ele perceber que não tem o número que importa',
    falas: [
      '"Quanto custou o último cliente que veio de anúncio?"',
      '"O relatório que você recebe mostra cliques ou mostra contratos?"',
      '"Repare: tem tudo neste relatório. Menos a única coluna que paga o seu aluguel."',
    ],
    exec: ['Se ele não souber o número, fique em silêncio. Não salve ele da pergunta.', 'Ataque o modelo, nunca uma agência pelo nome nem a agência dele.'],
  },
  whatsapp: {
    etapa: 'P · Problema', tempo: '2 min', foco: 'Mostrar o vazamento que ele não vê',
    falas: [
      '"Quantos contatos chegaram no mês passado e não viraram consulta?"',
      '"Esse contato não sumiu porque o anúncio foi ruim. Ele sumiu porque outro advogado respondeu antes."',
    ],
    exec: ['Pergunte se isso já aconteceu com ele. Quase sempre aconteceu, e ele vai contar uma história.'],
  },
  piloto: {
    etapa: 'I · Implicação', tempo: '2 min', foco: 'O dinheiro já está sendo perdido, e não no lugar que ele pensa',
    falas: [
      '"No escritório piloto, a maior parte do que se perdia estava no atendimento: demora e falta de retorno. Não no anúncio."',
      '"Quem paga para gerar contato e perde o contato no WhatsApp paga duas vezes."',
      '"Se fosse o seu caso, aumentar a verba só aumentaria o vazamento. Faz sentido?"',
    ],
    exec: ['Os 74% são de um escritório. Nunca apresente como média de mercado nem como promessa.'],
  },
  calculadora: {
    etapa: 'I · Implicação', tempo: '3 min', foco: 'Ele mesmo calcula o tamanho da dor',
    falas: [
      '"Quanto vale, em média, um contrato no seu escritório?"',
      '"Quantos contatos você acha que se perdem por mês? Seja conservador."',
      '"Isso é o que está saindo pela porta todo ano. Não sou eu dizendo, são os seus números."',
    ],
    exec: ['Use os botões + e − com os números que ELE disser. Nunca sugira valores altos.', 'Depois do total, fique em silêncio por alguns segundos.'],
  },
  inimigo: {
    etapa: 'I · Inimigo em comum', tempo: '2 min', foco: 'Dar nome ao culpado, para ele deixar de se culpar',
    falas: [
      '"Não é culpa sua. O modelo tradicional foi montado para cobrar pela atividade, não pelo resultado do escritório."',
      '"Quanto menos você enxerga, mais você depende de quem enxerga por você."',
    ],
    exec: ['Tom firme, sem raiva. O inimigo é o modelo, não as pessoas.', 'Se ele tem agência hoje: "Dá para usar a Jurisales junto e ver o que ela entrega."'],
  },
  necessidade: {
    etapa: 'N · Necessidade', tempo: '1 min', foco: 'Ele diz com a boca dele o que quer',
    falas: [
      '"Se você soubesse, todo mês, quanto custou cada contrato e onde os contatos param, o que mudaria nas suas decisões?"',
    ],
    exec: ['Espere a resposta inteira. É a frase que você repete antes do preço.'],
  },
  criterios: {
    etapa: 'N · Necessidade', tempo: '2 min', foco: 'Ele concorda com os critérios antes de ver a solução',
    falas: [
      '"Qualquer solução que você escolher, comigo ou não, precisa ter essas três coisas. Concorda?"',
      '"Tem mais alguma coisa que seria indispensável para você?"',
    ],
    exec: ['Só avance com um "sim" claro. Daqui em diante você só mostra o que cumpre esses três critérios.'],
  },
  produto: {
    etapa: 'Solução', tempo: '2 min', foco: 'Uma frase para o produto inteiro',
    falas: [
      '"A Jurisales junta o anúncio e o atendimento no mesmo lugar. Do contato até o contrato assinado."',
      '"Cada contato entra com a origem dele. Quando vira contrato, o sistema sabe quanto custou."',
    ],
    exec: ['Se a demonstração for ao vivo, abra o CRM agora e mostre as fases.'],
  },
  modulos: {
    etapa: 'Solução', tempo: '3 min', foco: 'Mostrar só o que resolve a dor que ele contou',
    falas: [
      '"Você me disse que [dor dele]. É exatamente aqui que isso aparece."',
      '"Não precisa usar tudo no primeiro dia. Começa conectando o Google Ads e registrando os contatos."',
    ],
    exec: ['Escolha dois módulos, no máximo. Apresentar os seis cansa e não vende.'],
  },
  custo: {
    etapa: 'Solução · critério 1', tempo: '2 min', foco: 'O número que o relatório antigo não tinha',
    falas: [
      '"Lembra da coluna que faltava? Está aqui."',
      '"Os números deste slide são um exemplo. No seu painel aparecem os seus."',
    ],
    exec: ['Volte ao slide do relatório se ele precisar ver o contraste.', 'Sempre diga que é ilustrativo. Nada de prometer custo por contrato.'],
  },
  controle: {
    etapa: 'Solução · critério 3', tempo: '2 min', foco: 'Tirar o medo de perder o controle',
    falas: [
      '"A conta de anúncios fica no seu nome. Se um dia você sair, tudo continua seu."',
      '"O sistema sugere. Nada muda na campanha sem você confirmar."',
    ],
    exec: ['Se ele já teve problema com agência, este é o slide que fecha a venda. Dê tempo.'],
  },
  oab: {
    etapa: 'Solução', tempo: '1 min', foco: 'Ética como argumento, não como medo',
    falas: [
      '"Os textos passam por uma checagem das regras do Provimento 205 antes de irem ao ar."',
      '"E a gente não promete cliente. Prometer resultado é vedado ao advogado, e a gente respeita isso também."',
    ],
    exec: ['Nunca diga "garantido", "dobre seus clientes" ou número de resultado.'],
  },
  ancora: {
    etapa: 'Preço · ancoragem', tempo: '2 min', foco: 'Ele compara o preço com o contrato, não com zero',
    falas: [
      '"Antes de te mostrar o preço: se fizer sentido, tem algum outro motivo que te impediria de começar hoje?"',
      '"Você calculou que perde [valor da calculadora] por ano. Olha o que custa enxergar isso."',
      '"Um único contrato médio seu paga vários meses de sistema."',
    ],
    exec: ['A pergunta de compromisso vem ANTES do preço. Se surgir objeção, resolva agora.', 'As faixas de mercado são referência. Ajuste à realidade do cliente.'],
  },
  planos: {
    etapa: 'Preço · planos', tempo: '3 min', foco: 'Indicar um plano, não mostrar três',
    falas: [
      '"Pelo que você me contou, o plano que faz sentido é o [plano]. Eu te explico por quê."',
      '"São R$ [valor] por dia. Menos que o estacionamento do fórum."',
    ],
    exec: ['Autônomo começando: Essencial. Já anuncia: Profissional. Quer alguém olhando junto: Avançado.', 'A verba de anúncio é paga direto ao Google, fora da mensalidade. Deixe claro.'],
  },
  risco: {
    etapa: 'Preço · risco zero', tempo: '1 min', foco: 'Tirar o último motivo para adiar',
    falas: [
      '"Você não precisa decidir hoje se vai assinar. Só precisa decidir se vai testar."',
      '"São 14 dias sem cartão. Se não fizer sentido, você simplesmente não assina."',
    ],
    exec: ['Faça a pergunta de fechamento e espere: "Vamos criar a sua conta agora?"'],
  },
  objecoes: {
    etapa: 'Objeções', tempo: 'quando surgir', foco: 'Responder curto e voltar para a pergunta dele',
    falas: [
      'Ouça a objeção inteira, repita com as palavras dele e só então responda.',
      'Depois da resposta: "Isso resolve a sua dúvida?" e volte para o fechamento.',
    ],
    exec: ['Se a objeção for preço, volte à calculadora, nunca ao desconto.'],
  },
  cta: {
    etapa: 'Fechamento', tempo: '2 min', foco: 'Sair com a conta criada ou com data marcada',
    falas: [
      '"Vamos criar sua conta agora, juntos? Leva cinco minutos."',
      '"Você me disse que [frase dele no slide da necessidade]. A primeira semana é para isso."',
    ],
    exec: ['Crie a conta com ele na chamada, em jurisales.com.br/criar-conta.', 'Não termine sem um próximo passo com dia e hora.'],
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

function Piloto() {
  return (
    <Tela claro>
      <Rotulo claro>Implicação · onde o dinheiro escapa</Rotulo>
      <div className="flex items-center gap-16">
        <motion.div {...sobe(0.1)} className="font-extrabold" style={{ fontSize: 200, lineHeight: 1, letterSpacing: '-8px', color: CEREJA }}>74%</motion.div>
        <div style={{ maxWidth: 560 }}>
          <Titulo tamanho={40}>da perda no funil do escritório piloto estava no atendimento.</Titulo>
          <motion.p {...sobe(0.25)} className="text-[21px] leading-relaxed mt-6" style={{ color: TEXTO }}>
            Não era o anúncio. Quem paga para gerar contato e perde o contato no WhatsApp paga duas vezes. E aumentar a verba só aumenta o vazamento.
          </motion.p>
        </div>
      </div>
      <motion.p {...sobe(0.4)} className="text-[14px] mt-10" style={{ color: APAGADO }}>
        Dado de um escritório, 441 conversas analisadas. Não é média de mercado.
      </motion.p>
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
    ['Fidelidade longa e multa para sair', 'Precisa poder sair quando não fizer sentido'],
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
  return (
    <div className="h-full flex flex-col justify-center px-24" style={{ ...FONTE, background: CEREJA, color: BRANCO }}>
      <motion.p {...sobe()} className="text-[18px] font-bold uppercase tracking-[0.2em]" style={{ color: ROSA }}>A pergunta</motion.p>
      <motion.h2 {...sobe(0.12)} className="font-extrabold mt-6"
        style={{ fontSize: 64, lineHeight: 1.08, letterSpacing: '-2px', maxWidth: 1060 }}>
        E se você soubesse, todo mês, quanto custou cada contrato e onde os contatos param?
      </motion.h2>
    </div>
  )
}

function Criterios() {
  const crit = [
    { n: '1', t: 'Ver o custo de cada contrato', d: 'Não de cada clique. De cada cliente que assinou.' },
    { n: '2', t: 'Não perder contato no caminho', d: 'Cada lead com fase, origem e próximo passo.' },
    { n: '3', t: 'Estar no comando', d: 'Conta no seu nome e nenhuma mudança sem a sua aprovação.' },
  ]
  return (
    <Tela>
      <Rotulo>Combinado antes da solução</Rotulo>
      <Titulo tamanho={48}>Qualquer solução que você escolher <Destaque>precisa ter três coisas.</Destaque></Titulo>
      <div className="grid grid-cols-3 gap-6 mt-12">
        {crit.map((c, i) => (
          <motion.div key={c.n} {...sobe(0.15 + i * 0.12)} className="rounded-2xl p-8" style={{ background: CARTAO }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[24px] font-extrabold" style={{ background: CEREJA }}>{c.n}</div>
            <div className="text-[26px] font-extrabold mt-5 leading-tight">{c.t}</div>
            <p className="text-[18px] leading-relaxed mt-3" style={{ color: CINZA }}>{c.d}</p>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Produto() {
  const fases = ['Anúncio', 'Lead', 'Qualificado', 'Consulta', 'Contrato']
  return (
    <Tela claro>
      <Rotulo claro>A solução</Rotulo>
      <Titulo>Do lead ao cliente, <Destaque>em um só lugar</Destaque>.</Titulo>
      <motion.p {...sobe(0.12)} className="text-[22px] mt-5" style={{ color: TEXTO, maxWidth: 900 }}>
        Cada contato entra com a origem dele. Quando vira contrato, o sistema sabe de onde veio e quanto custou.
      </motion.p>
      <div className="flex items-center gap-3 mt-14">
        {fases.map((f, i) => (
          <motion.div key={f} {...sobe(0.2 + i * 0.1)} className="flex items-center gap-3 flex-1">
            <div className="flex-1 rounded-2xl py-7 text-center text-[24px] font-extrabold"
              style={{ background: i === fases.length - 1 ? CEREJA : ROSA, color: i === fases.length - 1 ? BRANCO : GRAFITE }}>{f}</div>
            {i < fases.length - 1 && <span className="text-[28px] font-bold" style={{ color: CEREJA }}>›</span>}
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Modulos() {
  const mods = [
    { t: 'Tráfego', d: 'Campanhas do Google Ads: criar, editar e acompanhar sem sair do sistema.' },
    { t: 'CRM', d: 'As fases do atendimento, do primeiro contato ao contrato assinado.' },
    { t: 'Insights', d: 'Metas do mês e o que precisa da sua atenção hoje.' },
    { t: 'Buscas', d: 'O que as pessoas pesquisaram e o bloqueio do que queima verba.' },
    { t: 'Regras OAB', d: 'Checagem dos textos dos anúncios antes de irem ao ar.' },
    { t: 'Escola', d: 'Trilhas curtas de marketing jurídico para o escritório aprender junto.' },
  ]
  return (
    <Tela>
      <Rotulo>O que vem no sistema</Rotulo>
      <Titulo tamanho={46}>Tudo o que liga o anúncio ao contrato.</Titulo>
      <div className="grid grid-cols-3 gap-5 mt-10">
        {mods.map((m, i) => (
          <motion.div key={m.t} {...sobe(0.12 + i * 0.07)} className="rounded-2xl p-6" style={{ background: CARTAO }}>
            <div className="flex items-center gap-3">
              <span style={{ width: 10, height: 10, borderRadius: 3, background: CEREJA }} />
              <span className="text-[24px] font-extrabold">{m.t}</span>
            </div>
            <p className="text-[17px] leading-relaxed mt-3" style={{ color: CINZA }}>{m.d}</p>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Custo() {
  const linhas = [
    ['Família', '18 leads', '4 contratos', 'R$ 210'],
    ['Previdenciário', '11 leads', '2 contratos', 'R$ 340'],
    ['Trabalhista', '9 leads', '1 contrato', 'R$ 520'],
  ]
  return (
    <Tela claro>
      <Rotulo claro>Critério 1 · a coluna que faltava</Rotulo>
      <Titulo>Custo por <Destaque>cliente fechado</Destaque>. Não por clique.</Titulo>
      <motion.div {...sobe(0.2)} className="rounded-2xl mt-10 overflow-hidden" style={{ border: `2px solid ${CINZA}` }}>
        <div className="grid grid-cols-4 px-8 py-4 text-[15px] font-bold uppercase tracking-widest" style={{ background: CINZA, color: TEXTO }}>
          <span>Área</span><span>Contatos</span><span>Contratos</span><span className="text-right">Custo por contrato</span>
        </div>
        {linhas.map(l => (
          <div key={l[0]} className="grid grid-cols-4 px-8 py-5 text-[24px] font-semibold" style={{ borderTop: `1px solid ${CINZA}` }}>
            <span className="font-extrabold">{l[0]}</span><span style={{ color: TEXTO }}>{l[1]}</span>
            <span style={{ color: TEXTO }}>{l[2]}</span><span className="text-right font-extrabold" style={{ color: CEREJA }}>{l[3]}</span>
          </div>
        ))}
      </motion.div>
      <motion.p {...sobe(0.35)} className="text-[14px] mt-4" style={{ color: APAGADO }}>
        Exemplo ilustrativo. No painel do escritório aparecem os números reais dele.
      </motion.p>
    </Tela>
  )
}

function Controle() {
  const itens = [
    { t: 'A conta é sua', d: 'A conta de anúncios fica no nome do advogado. Se um dia sair, tudo continua dele.' },
    { t: 'Nada muda sem você', d: 'O sistema sugere. Nenhuma alteração de campanha acontece sem a sua confirmação.' },
    { t: 'Cobrança intocada', d: 'Nunca altera cartão, forma de pagamento ou cobrança do Google.' },
    { t: 'Sem refém', d: 'Sem fidelidade e sem depender de ninguém para ver o próprio número.' },
  ]
  return (
    <Tela>
      <Rotulo>Critério 3 · você no comando</Rotulo>
      <Titulo tamanho={50}>O advogado decide. <Destaque>O sistema trabalha.</Destaque></Titulo>
      <div className="grid grid-cols-2 gap-5 mt-10">
        {itens.map((it, i) => (
          <motion.div key={it.t} {...sobe(0.12 + i * 0.08)} className="rounded-2xl p-7" style={{ background: CARTAO }}>
            <div className="text-[26px] font-extrabold">{it.t}</div>
            <p className="text-[18px] leading-relaxed mt-2" style={{ color: CINZA }}>{it.d}</p>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Oab() {
  return (
    <Tela claro>
      <Rotulo claro>Ética em primeiro lugar</Rotulo>
      <div className="flex items-center gap-16">
        <div style={{ maxWidth: 640 }}>
          <Titulo tamanho={50}>Feito para advocacia. <Destaque>Dentro do Provimento 205.</Destaque></Titulo>
          <motion.p {...sobe(0.15)} className="text-[21px] leading-relaxed mt-6" style={{ color: TEXTO }}>
            Os textos dos anúncios passam por uma checagem das regras da OAB antes de irem ao ar.
          </motion.p>
        </div>
        <motion.div {...sobe(0.3)} className="rounded-3xl p-10 flex-1" style={{ background: CEREJA, color: BRANCO }}>
          <div className="text-[44px] font-extrabold leading-tight">Não prometemos clientes.</div>
          <p className="text-[20px] mt-4 leading-relaxed" style={{ color: ROSA }}>
            Mostramos de onde eles vêm, quanto custam e onde se perdem. A decisão é do escritório.
          </p>
        </motion.div>
      </div>
    </Tela>
  )
}

function Ancora() {
  const barras = [
    { t: 'Um contrato médio de honorários', v: 'R$ 3.000', w: 100, cor: '#3A3A42' },
    { t: 'Agência de marketing jurídico (faixa comum)', v: 'R$ 1.500 a 3.000/mês', w: 75, cor: '#3A3A42' },
    { t: 'Jurisales Profissional', v: 'R$ 497/mês', w: 16.5, cor: CEREJA },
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
        Um único contrato médio paga <Destaque>6 meses</Destaque> do plano Profissional.
      </motion.p>
      <motion.p {...sobe(1)} className="text-[14px] mt-2" style={{ color: APAGADO }}>
        Valores de referência. Use o valor de contrato que o cliente informou na calculadora.
      </motion.p>
    </Tela>
  )
}

function Planos() {
  const planos = [
    { nome: 'Essencial', preco: 347, para: 'Advogado que está começando a receber clientes pela internet.', itens: ['Tudo o que vem no sistema', '50 perguntas à inteligência por mês', '5 planos de campanha por mês', 'Suporte pelo WhatsApp'] },
    { nome: 'Profissional', preco: 497, destaque: true, para: 'Escritório que já anuncia e quer crescer com método.', itens: ['Tudo do Essencial', '200 perguntas à inteligência por mês', '20 planos de campanha por mês', 'Suporte prioritário'] },
    { nome: 'Avançado', preco: 897, para: 'Quem quer um especialista olhando junto.', itens: ['Tudo do Profissional', '400 perguntas à inteligência por mês', '40 planos de campanha por mês', 'Reunião mensal de 30 min com especialista'] },
  ]
  return (
    <Tela claro>
      <Rotulo claro>Planos</Rotulo>
      <div className="grid grid-cols-3 gap-5 mt-2">
        {planos.map((p, i) => (
          <motion.div key={p.nome} {...sobe(0.1 + i * 0.1)} className="rounded-2xl p-7 flex flex-col"
            style={{ background: p.destaque ? GRAFITE : BRANCO, color: p.destaque ? BRANCO : GRAFITE, border: `2px solid ${p.destaque ? GRAFITE : CINZA}`, transform: p.destaque ? 'scale(1.03)' : 'none' }}>
            <div className="flex items-center gap-3">
              <span className="text-[26px] font-extrabold">{p.nome}</span>
              {p.destaque && <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ background: CEREJA }}>Recomendado</span>}
            </div>
            <p className="text-[15px] mt-2" style={{ color: p.destaque ? CINZA : '#6A6A72', minHeight: 44 }}>{p.para}</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-[18px] font-bold">R$</span>
              <span className="text-[52px] font-extrabold" style={{ letterSpacing: '-2px', color: p.destaque ? BRANCO : CEREJA }}>{p.preco}</span>
              <span className="text-[16px]" style={{ color: p.destaque ? CINZA : '#6A6A72' }}>/mês</span>
            </div>
            <div className="text-[15px] font-semibold" style={{ color: p.destaque ? ROSA : CEREJA }}>
              {(p.preco / 30).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} por dia
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {p.itens.map(it => (
                <div key={it} className="flex gap-2 text-[16px]">
                  <span style={{ color: CEREJA }}>✓</span><span>{it}</span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
      <motion.p {...sobe(0.45)} className="text-[16px] mt-6 text-center" style={{ color: TEXTO }}>
        Sem fidelidade · A verba de anúncio é paga direto ao Google, fora da mensalidade
      </motion.p>
    </Tela>
  )
}

function Risco() {
  const itens = [
    ['14 dias grátis', 'Use o sistema completo antes de pagar qualquer coisa.'],
    ['Sem cartão', 'Para testar, não pedimos cartão de crédito.'],
    ['Sem fidelidade', 'Cancela quando quiser, sem multa.'],
    ['Tudo continua seu', 'A conta de anúncios e o histórico ficam com o escritório.'],
  ]
  return (
    <Tela>
      <Rotulo>Risco zero</Rotulo>
      <Titulo tamanho={50}>Você não decide se vai assinar. <Destaque>Só se vai testar.</Destaque></Titulo>
      <div className="grid grid-cols-4 gap-5 mt-12">
        {itens.map(([t, d], i) => (
          <motion.div key={t} {...sobe(0.15 + i * 0.1)} className="rounded-2xl p-7" style={{ background: i === 0 ? CEREJA : CARTAO }}>
            <div className="text-[26px] font-extrabold leading-tight">{t}</div>
            <p className="text-[17px] leading-relaxed mt-3" style={{ color: i === 0 ? ROSA : CINZA }}>{d}</p>
          </motion.div>
        ))}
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
    { o: '"Está caro."', r: 'Volte à conta que você fez: o que custa um ano sem enxergar o funil? E são 14 dias para testar antes.' },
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
  const passos = ['Criar a conta juntos, agora', 'Conectar o Google Ads', 'Cadastrar os primeiros contatos']
  return (
    <div className="h-full relative overflow-hidden flex flex-col items-center justify-center text-center px-24"
      style={{ ...FONTE, color: BRANCO, background: `radial-gradient(circle at 50% 50%, ${CEREJA}30 0, transparent 55%), ${GRAFITE}` }}>
      <motion.img {...sobe()} src="/jurisales-logo-branco.png" alt="Jurisales" style={{ height: 76, width: 'auto' }} />
      <motion.h2 {...sobe(0.15)} className="font-extrabold mt-10" style={{ fontSize: 54, lineHeight: 1.08, letterSpacing: '-2px', maxWidth: 1000 }}>
        Daqui a 14 dias você vai saber <Destaque>quanto custa cada cliente</Destaque> do seu escritório.
      </motion.h2>
      <div className="flex gap-4 mt-10">
        {passos.map((p, i) => (
          <motion.div key={p} {...sobe(0.3 + i * 0.1)} className="rounded-2xl px-6 py-4 flex items-center gap-3" style={{ background: CARTAO }}>
            <span className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold" style={{ background: CEREJA }}>{i + 1}</span>
            <span className="text-[19px] font-semibold">{p}</span>
          </motion.div>
        ))}
      </div>
      <motion.div {...sobe(0.6)} className="mt-8 rounded-2xl px-10 py-4 text-[24px] font-extrabold" style={{ background: CEREJA }}>
        jurisales.com.br/criar-conta
      </motion.div>
    </div>
  )
}

export const JURISALES_PITCH_SLIDES = [
  { id: 'js01', label: 'Capa', C: modo('capa', Capa) },
  { id: 'js02', label: 'S · Situação', C: modo('situacao', Situacao) },
  { id: 'js03', label: 'P · Indicação', C: modo('indicacao', Indicacao) },
  { id: 'js04', label: 'P · Relatório', C: modo('relatorio', Relatorio) },
  { id: 'js05', label: 'P · WhatsApp', C: modo('whatsapp', Whatsapp) },
  { id: 'js06', label: 'I · Piloto', C: modo('piloto', Piloto) },
  { id: 'js07', label: 'I · Calculadora', C: modo('calculadora', Calculadora) },
  { id: 'js08', label: 'I · Inimigo', C: modo('inimigo', Inimigo) },
  { id: 'js09', label: 'N · A pergunta', C: modo('necessidade', Necessidade) },
  { id: 'js10', label: 'N · Critérios', C: modo('criterios', Criterios) },
  { id: 'js11', label: 'Solução', C: modo('produto', Produto) },
  { id: 'js12', label: 'Módulos', C: modo('modulos', Modulos) },
  { id: 'js13', label: 'Custo por contrato', C: modo('custo', Custo) },
  { id: 'js14', label: 'Controle', C: modo('controle', Controle) },
  { id: 'js15', label: 'OAB', C: modo('oab', Oab) },
  { id: 'js16', label: 'Ancoragem', C: modo('ancora', Ancora) },
  { id: 'js17', label: 'Planos', C: modo('planos', Planos) },
  { id: 'js18', label: 'Risco zero', C: modo('risco', Risco) },
  { id: 'js19', label: 'Objeções', C: modo('objecoes', Objecoes) },
  { id: 'js20', label: 'Fechamento', C: modo('cta', Cta) },
]
