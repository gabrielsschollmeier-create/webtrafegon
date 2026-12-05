import { motion } from 'framer-motion'

const CEREJA = '#B5122B'
const GRAFITE = '#1A1A1D'
const ROSA = '#FFF0F2'
const CINZA = '#E2E2E6'
const BRANCO = '#FFFFFF'

const FONTE = { fontFamily: "'Inter', system-ui, sans-serif" }

const sobe = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
})

const ROTEIRO = {
  capa: {
    tempo: '1 min', foco: 'Quebrar o gelo e combinar a agenda',
    falas: [
      '"Antes de eu mostrar qualquer coisa, quero entender como o seu escritório consegue cliente hoje. Pode ser?"',
      '"Em 20 minutos você vai saber se a Jurisales faz sentido para você. Se não fizer, eu te falo."',
    ],
    exec: ['Confirme quem decide. Se houver sócio, pergunte se ele pode entrar na conversa.'],
  },
  situacao: {
    tempo: '3 min', foco: 'Fazer o advogado contar como capta hoje',
    falas: [
      '"De onde vieram os últimos cinco clientes que fecharam com você?"',
      '"Você já anunciou no Google ou no Instagram? Sozinho ou com agência?"',
      '"Quem atende o WhatsApp quando chega um contato novo?"',
    ],
    exec: ['Anote as respostas com as palavras dele. Você vai usar no fechamento.', 'Não apresente nada ainda. Quem fala aqui é o cliente.'],
  },
  problema: {
    tempo: '3 min', foco: 'Ele precisa admitir que não sabe o número',
    falas: [
      '"Quanto custou o último cliente que veio de anúncio?"',
      '"O relatório que você recebe mostra cliques ou mostra contratos?"',
      '"Quantos contatos chegaram no mês passado e não viraram consulta?"',
    ],
    exec: ['Se ele não souber responder, não corrija. Deixe o silêncio fazer o trabalho.', 'Se ele souber o número de cabeça, elogie e vá para o slide de controle.'],
  },
  implicacao: {
    tempo: '2 min', foco: 'Mostrar que o vazamento costuma estar no atendimento',
    falas: [
      '"No escritório piloto, a maior parte do que se perdia estava no atendimento: demora para responder e falta de retorno. Não no anúncio."',
      '"Se fosse o seu caso, você estaria pagando para gerar contato e perdendo esse contato no WhatsApp."',
      '"O que acontece com um mês ruim de indicação hoje?"',
    ],
    exec: ['Os 74% são do escritório piloto. Nunca apresente como média do mercado nem como promessa.'],
  },
  necessidade: {
    tempo: '1 min', foco: 'Ele diz com a boca dele o que quer',
    falas: [
      '"Se você soubesse, todo mês, quanto custou cada contrato e onde os contatos param, o que mudaria nas suas decisões?"',
    ],
    exec: ['Espere a resposta inteira. É a frase que você repete no fechamento.'],
  },
  produto: {
    tempo: '2 min', foco: 'Uma frase para o produto inteiro',
    falas: [
      '"A Jurisales junta o anúncio e o atendimento no mesmo lugar. Do contato até o contrato assinado."',
      '"Cada lead entra com a origem dele. Quando vira contrato, o sistema sabe quanto custou."',
    ],
    exec: ['Se a demonstração for ao vivo, abra o CRM agora e mostre as fases.'],
  },
  modulos: {
    tempo: '3 min', foco: 'Mostrar só o que resolve a dor que ele contou',
    falas: [
      '"Você me disse que [dor dele]. É exatamente aqui que isso aparece."',
      '"Não precisa usar tudo no primeiro dia. Começa conectando o Google Ads e registrando os contatos."',
    ],
    exec: ['Escolha dois módulos, no máximo. Apresentar os cinco cansa e não vende.'],
  },
  custo: {
    tempo: '2 min', foco: 'O número que nenhuma agência mostra',
    falas: [
      '"Aqui não aparece custo por clique. Aparece custo por cliente fechado."',
      '"Os números deste slide são um exemplo. No seu painel aparecem os seus."',
    ],
    exec: ['Sempre diga que o exemplo é ilustrativo. Nada de prometer valor de custo por contrato.'],
  },
  controle: {
    tempo: '2 min', foco: 'Tirar o medo de perder o controle da conta',
    falas: [
      '"A conta de anúncios fica no seu nome. Se um dia você sair, tudo continua seu."',
      '"O sistema sugere. Nada muda na campanha sem você confirmar."',
      '"Ele não mexe em cobrança, cartão nem forma de pagamento do Google."',
    ],
    exec: ['Se ele já teve problema com agência, este é o slide que fecha a venda. Dê tempo.'],
  },
  oab: {
    tempo: '1 min', foco: 'Ética como argumento, não como medo',
    falas: [
      '"Os textos passam por uma checagem das regras do Provimento 205 antes de irem ao ar."',
      '"E a gente não promete cliente. Prometer resultado é vedado ao advogado, e a gente respeita isso também."',
    ],
    exec: ['Nunca diga "garantido", "dobre seus clientes" ou qualquer número de resultado.'],
  },
  planos: {
    tempo: '3 min', foco: 'Indicar um plano, não mostrar três',
    falas: [
      '"Pelo que você me contou, o plano que faz sentido é o [plano]. Eu te explico por quê."',
      '"Você testa 14 dias sem cartão. Só assina se fizer sentido."',
    ],
    exec: ['Autônomo começando: Essencial. Já anuncia: Profissional. Quer alguém olhando junto: Avançado.', 'A verba de anúncio é paga direto ao Google, fora da mensalidade. Deixe isso claro.'],
  },
  objecoes: {
    tempo: 'quando surgir', foco: 'Responder curto e voltar para a pergunta dele',
    falas: [
      'Ouça a objeção inteira, repita com as palavras dele e só então responda.',
      'Depois da resposta, pergunte: "Isso resolve a sua dúvida?"',
    ],
    exec: ['Se a objeção for preço, volte ao custo de um mês sem indicação, não ao desconto.'],
  },
  cta: {
    tempo: '2 min', foco: 'Sair com o teste criado ou a data marcada',
    falas: [
      '"Vamos criar sua conta agora, juntos? Leva cinco minutos."',
      '"Na primeira semana eu te ajudo a conectar o Google Ads e a cadastrar os primeiros contatos."',
    ],
    exec: ['Não termine sem um próximo passo com data.', 'Crie a conta com ele na chamada, em jurisales.com.br/criar-conta.'],
  },
}

function Roteiro({ id }) {
  const r = ROTEIRO[id]
  return (
    <div className="h-full flex flex-col p-10 gap-5 overflow-auto" style={{ ...FONTE, background: GRAFITE }}>
      <div className="flex items-center gap-3">
        <span className="px-3 py-1 rounded-lg text-lg font-extrabold" style={{ background: CEREJA, color: BRANCO }}>{r.tempo}</span>
        <span className="text-lg font-semibold" style={{ color: CINZA }}>{r.foco}</span>
      </div>
      <div className="flex flex-col gap-3">
        <div className="text-[15px] font-extrabold uppercase tracking-widest" style={{ color: ROSA }}>O que falar</div>
        {r.falas.map((f, i) => (
          <div key={i} className="rounded-xl px-5 py-3 text-[20px] leading-relaxed"
            style={{ background: '#26262B', color: BRANCO, borderLeft: `4px solid ${CEREJA}` }}>{f}</div>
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

function Tela({ claro, children, className = '' }) {
  return (
    <div className={`h-full relative overflow-hidden flex flex-col px-20 py-14 ${className}`}
      style={{ ...FONTE, background: claro ? BRANCO : GRAFITE, color: claro ? GRAFITE : BRANCO }}>
      <div className="flex-1 flex flex-col justify-center pb-10">{children}</div>
      <div className="absolute left-20 right-20 bottom-7 flex items-center justify-between">
        <img src={claro ? '/jurisales-logo-cereja.png' : '/jurisales-logo-branco.png'} alt="Jurisales" style={{ height: 32 }} />
        <span className="text-[13px] font-semibold tracking-widest uppercase" style={{ color: claro ? '#8A8A93' : '#77777F' }}>jurisales.com.br</span>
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
        O sistema que liga o anúncio ao contrato assinado, feito só para advocacia.
      </motion.p>
    </div>
  )
}

function Situacao() {
  const itens = [
    { n: '01', t: 'Indicação', d: 'Tem mês que a agenda lota. Tem mês que não entra ninguém.' },
    { n: '02', t: 'Instagram', d: 'Posta com frequência, recebe curtidas e poucas mensagens de quem quer contratar.' },
    { n: '03', t: 'Agência', d: 'Paga todo mês e recebe relatório de clique e alcance. De contrato, ninguém fala.' },
  ]
  return (
    <Tela claro>
      <Rotulo claro>Como o escritório capta hoje</Rotulo>
      <Titulo>Quase todo escritório cresce <Destaque>no escuro</Destaque>.</Titulo>
      <div className="grid grid-cols-3 gap-6 mt-12">
        {itens.map((it, i) => (
          <motion.div key={it.n} {...sobe(0.15 + i * 0.1)} className="rounded-2xl p-8" style={{ background: ROSA }}>
            <div className="text-[15px] font-extrabold" style={{ color: CEREJA }}>{it.n}</div>
            <div className="text-[30px] font-extrabold mt-2">{it.t}</div>
            <p className="text-[19px] leading-relaxed mt-3" style={{ color: '#4A4A52' }}>{it.d}</p>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Problema() {
  const perguntas = [
    'Quanto custou o último cliente que veio de anúncio?',
    'Quantos contatos chegaram no mês passado e não viraram consulta?',
    'Qual área do Direito traz o cliente mais barato?',
  ]
  return (
    <Tela>
      <Rotulo>O problema</Rotulo>
      <Titulo>Três perguntas que quase ninguém <Destaque>sabe responder</Destaque>.</Titulo>
      <div className="flex flex-col gap-4 mt-12">
        {perguntas.map((p, i) => (
          <motion.div key={p} {...sobe(0.15 + i * 0.12)} className="flex items-center gap-6 rounded-2xl px-8 py-6" style={{ background: '#26262B' }}>
            <span className="text-[40px] font-extrabold" style={{ color: CEREJA, width: 44 }}>?</span>
            <span className="text-[26px] font-semibold">{p}</span>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Implicacao() {
  return (
    <Tela claro>
      <Rotulo claro>Onde o cliente se perde</Rotulo>
      <div className="flex items-center gap-16">
        <motion.div {...sobe(0.1)} className="font-extrabold" style={{ fontSize: 200, lineHeight: 1, letterSpacing: '-8px', color: CEREJA }}>74%</motion.div>
        <div style={{ maxWidth: 560 }}>
          <Titulo tamanho={40}>da perda no funil do escritório piloto estava no atendimento.</Titulo>
          <motion.p {...sobe(0.25)} className="text-[21px] leading-relaxed mt-6" style={{ color: '#4A4A52' }}>
            Demora para responder e falta de retorno. Não era o anúncio. Quem paga para gerar contato e perde o contato no WhatsApp paga duas vezes.
          </motion.p>
        </div>
      </div>
      <motion.p {...sobe(0.4)} className="text-[14px] mt-10" style={{ color: '#8A8A93' }}>
        Dado de um escritório, 441 conversas analisadas. Não é média de mercado.
      </motion.p>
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

function Produto() {
  const fases = ['Anúncio', 'Lead', 'Qualificado', 'Consulta', 'Contrato']
  return (
    <Tela>
      <Rotulo>O que é a Jurisales</Rotulo>
      <Titulo>Do lead ao cliente, <Destaque>em um só lugar</Destaque>.</Titulo>
      <motion.p {...sobe(0.12)} className="text-[22px] mt-5" style={{ color: CINZA, maxWidth: 900 }}>
        Cada contato entra com a origem dele. Quando vira contrato, o sistema sabe de onde veio e quanto custou.
      </motion.p>
      <div className="flex items-center gap-3 mt-14">
        {fases.map((f, i) => (
          <motion.div key={f} {...sobe(0.2 + i * 0.1)} className="flex items-center gap-3 flex-1">
            <div className="flex-1 rounded-2xl py-7 text-center text-[24px] font-extrabold"
              style={{ background: i === fases.length - 1 ? CEREJA : '#26262B' }}>{f}</div>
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
    <Tela claro>
      <Rotulo claro>O que vem no sistema</Rotulo>
      <Titulo tamanho={46}>Tudo o que liga o anúncio ao contrato.</Titulo>
      <div className="grid grid-cols-3 gap-5 mt-10">
        {mods.map((m, i) => (
          <motion.div key={m.t} {...sobe(0.12 + i * 0.07)} className="rounded-2xl p-6"
            style={{ background: BRANCO, border: `2px solid ${CINZA}` }}>
            <div className="flex items-center gap-3">
              <span style={{ width: 10, height: 10, borderRadius: 3, background: CEREJA }} />
              <span className="text-[24px] font-extrabold">{m.t}</span>
            </div>
            <p className="text-[17px] leading-relaxed mt-3" style={{ color: '#4A4A52' }}>{m.d}</p>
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
    <Tela>
      <Rotulo>O número que importa</Rotulo>
      <Titulo>Custo por <Destaque>cliente fechado</Destaque>. Não por clique.</Titulo>
      <motion.div {...sobe(0.2)} className="rounded-2xl mt-10 overflow-hidden" style={{ background: '#26262B' }}>
        <div className="grid grid-cols-4 px-8 py-4 text-[15px] font-bold uppercase tracking-widest" style={{ color: '#8A8A93' }}>
          <span>Área</span><span>Contatos</span><span>Contratos</span><span className="text-right">Custo por contrato</span>
        </div>
        {linhas.map(l => (
          <div key={l[0]} className="grid grid-cols-4 px-8 py-5 text-[24px] font-semibold" style={{ borderTop: '1px solid #33333A' }}>
            <span className="font-extrabold">{l[0]}</span><span style={{ color: CINZA }}>{l[1]}</span>
            <span style={{ color: CINZA }}>{l[2]}</span><span className="text-right font-extrabold" style={{ color: BRANCO }}>{l[3]}</span>
          </div>
        ))}
      </motion.div>
      <motion.p {...sobe(0.35)} className="text-[14px] mt-4" style={{ color: '#8A8A93' }}>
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
    { t: 'Sem refém', d: 'Sem fidelidade, sem relatório maquiado, sem depender de ninguém para ver o próprio número.' },
  ]
  return (
    <Tela claro>
      <Rotulo claro>Você no comando</Rotulo>
      <Titulo tamanho={50}>O advogado decide. <Destaque>O sistema trabalha.</Destaque></Titulo>
      <div className="grid grid-cols-2 gap-5 mt-10">
        {itens.map((it, i) => (
          <motion.div key={it.t} {...sobe(0.12 + i * 0.08)} className="rounded-2xl p-7" style={{ background: ROSA }}>
            <div className="text-[26px] font-extrabold" style={{ color: CEREJA }}>{it.t}</div>
            <p className="text-[18px] leading-relaxed mt-2" style={{ color: '#4A4A52' }}>{it.d}</p>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Oab() {
  return (
    <Tela>
      <Rotulo>Ética em primeiro lugar</Rotulo>
      <div className="flex items-center gap-16">
        <div style={{ maxWidth: 640 }}>
          <Titulo tamanho={50}>Feito para advocacia. <Destaque>Dentro do Provimento 205.</Destaque></Titulo>
          <motion.p {...sobe(0.15)} className="text-[21px] leading-relaxed mt-6" style={{ color: CINZA }}>
            Os textos dos anúncios passam por uma checagem das regras da OAB antes de irem ao ar.
          </motion.p>
        </div>
        <motion.div {...sobe(0.3)} className="rounded-3xl p-10 flex-1" style={{ background: CEREJA }}>
          <div className="text-[44px] font-extrabold leading-tight">Não prometemos clientes.</div>
          <p className="text-[20px] mt-4 leading-relaxed" style={{ color: ROSA }}>
            Mostramos de onde eles vêm, quanto custam e onde se perdem. A decisão é do escritório.
          </p>
        </motion.div>
      </div>
    </Tela>
  )
}

function Planos() {
  const planos = [
    { nome: 'Essencial', preco: '347', para: 'Advogado que está começando a receber clientes pela internet.', itens: ['Tudo o que vem no sistema', '50 perguntas à inteligência por mês', '5 planos de campanha por mês', 'Suporte pelo WhatsApp'] },
    { nome: 'Profissional', preco: '497', destaque: true, para: 'Escritório que já anuncia e quer crescer com método.', itens: ['Tudo do Essencial', '200 perguntas à inteligência por mês', '20 planos de campanha por mês', 'Suporte prioritário'] },
    { nome: 'Avançado', preco: '897', para: 'Quem quer um especialista olhando junto.', itens: ['Tudo do Profissional', '400 perguntas à inteligência por mês', '40 planos de campanha por mês', 'Reunião mensal de 30 min com especialista'] },
  ]
  return (
    <Tela claro>
      <Rotulo claro>Planos</Rotulo>
      <div className="grid grid-cols-3 gap-5 mt-2">
        {planos.map((p, i) => (
          <motion.div key={p.nome} {...sobe(0.1 + i * 0.1)} className="rounded-2xl p-7 flex flex-col"
            style={{ background: p.destaque ? GRAFITE : BRANCO, color: p.destaque ? BRANCO : GRAFITE, border: `2px solid ${p.destaque ? GRAFITE : CINZA}` }}>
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
      <motion.p {...sobe(0.45)} className="text-[16px] mt-6 text-center" style={{ color: '#4A4A52' }}>
        14 dias grátis, sem cartão · Sem fidelidade · A verba de anúncio é paga direto ao Google
      </motion.p>
    </Tela>
  )
}

function Objecoes() {
  const obj = [
    { o: '"Já tenho agência."', r: 'Dá para usar junto. A Jurisales mostra quanto cada contrato custou, com ou sem agência.' },
    { o: '"Não tenho tempo para mais um sistema."', r: 'O dia a dia é registrar o contato e mudar a fase. O resto o sistema calcula.' },
    { o: '"Marketing de advogado é proibido."', r: 'Publicidade informativa é permitida pelo Provimento 205. Os textos passam por checagem.' },
    { o: '"Isso garante cliente?"', r: 'Não. Mostra de onde os clientes vêm, quanto custam e onde se perdem.' },
    { o: '"Está caro."', r: 'Compare com o que custa um mês sem cliente novo. E você testa 14 dias antes de pagar.' },
  ]
  return (
    <Tela>
      <Rotulo>Objeções frequentes</Rotulo>
      <div className="flex flex-col gap-3 mt-2">
        {obj.map((x, i) => (
          <motion.div key={x.o} {...sobe(0.08 + i * 0.07)} className="grid gap-6 rounded-2xl px-7 py-4"
            style={{ gridTemplateColumns: '400px 1fr', background: '#26262B', borderLeft: `4px solid ${CEREJA}` }}>
            <span className="text-[21px] font-extrabold" style={{ color: BRANCO }}>{x.o}</span>
            <span className="text-[19px] leading-snug" style={{ color: CINZA }}>{x.r}</span>
          </motion.div>
        ))}
      </div>
    </Tela>
  )
}

function Cta() {
  return (
    <div className="h-full relative overflow-hidden flex flex-col items-center justify-center text-center px-24"
      style={{ ...FONTE, color: BRANCO, background: `radial-gradient(circle at 50% 50%, ${CEREJA}30 0, transparent 55%), ${GRAFITE}` }}>
      <motion.img {...sobe()} src="/jurisales-logo-branco.png" alt="Jurisales" style={{ height: 84, width: 'auto' }} />
      <motion.h2 {...sobe(0.15)} className="font-extrabold mt-12" style={{ fontSize: 60, lineHeight: 1.08, letterSpacing: '-2px', maxWidth: 1000 }}>
        Teste 14 dias e veja <Destaque>o custo de cada cliente</Destaque> do seu escritório.
      </motion.h2>
      <motion.div {...sobe(0.3)} className="mt-10 rounded-2xl px-10 py-5 text-[26px] font-extrabold" style={{ background: CEREJA }}>
        jurisales.com.br/criar-conta
      </motion.div>
      <motion.p {...sobe(0.4)} className="mt-5 text-[18px]" style={{ color: CINZA }}>Sem cartão. Sem fidelidade.</motion.p>
    </div>
  )
}

export const JURISALES_PITCH_SLIDES = [
  { id: 'js01', label: 'Capa', C: modo('capa', Capa) },
  { id: 'js02', label: 'Situação', C: modo('situacao', Situacao) },
  { id: 'js03', label: 'Problema', C: modo('problema', Problema) },
  { id: 'js04', label: 'Implicação', C: modo('implicacao', Implicacao) },
  { id: 'js05', label: 'Necessidade', C: modo('necessidade', Necessidade) },
  { id: 'js06', label: 'O que é', C: modo('produto', Produto) },
  { id: 'js07', label: 'Módulos', C: modo('modulos', Modulos) },
  { id: 'js08', label: 'Custo por contrato', C: modo('custo', Custo) },
  { id: 'js09', label: 'Controle', C: modo('controle', Controle) },
  { id: 'js10', label: 'OAB', C: modo('oab', Oab) },
  { id: 'js11', label: 'Planos', C: modo('planos', Planos) },
  { id: 'js12', label: 'Objeções', C: modo('objecoes', Objecoes) },
  { id: 'js13', label: 'Próximo passo', C: modo('cta', Cta) },
]
