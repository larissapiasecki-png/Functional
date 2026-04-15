import React, { useMemo, useState } from 'react'

const LETTER_MAP = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
}

const MASTER = new Set([11, 22, 33])
const VOWELS = new Set(['A','E','I','O','U'])

function normalizeText(value) {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
}

function reduceNumber(num) {
  let current = num
  while (current > 9 && !MASTER.has(current)) {
    current = String(current).split('').reduce((sum, d) => sum + Number(d), 0)
  }
  return current
}

function nameValues(name) {
  return normalizeText(name)
    .replace(/[^A-Z]/g, '')
    .split('')
    .map((char) => ({ char, value: LETTER_MAP[char] || 0 }))
    .filter((item) => item.value > 0)
}

function calcExpression(name) {
  return reduceNumber(nameValues(name).reduce((sum, item) => sum + item.value, 0))
}

function calcSoul(name) {
  return reduceNumber(nameValues(name)
    .filter((item) => VOWELS.has(item.char))
    .reduce((sum, item) => sum + item.value, 0))
}

function calcPersonality(name) {
  return reduceNumber(nameValues(name)
    .filter((item) => !VOWELS.has(item.char))
    .reduce((sum, item) => sum + item.value, 0))
}

function calcDestiny(date) {
  const digits = (date || '').replace(/\D/g, '').split('').map(Number)
  if (!digits.length) return null
  return reduceNumber(digits.reduce((sum, n) => sum + n, 0))
}

function calcPersonalYear(date, year = 2026) {
  if (!date) return null
  const [yyyy, mm, dd] = date.split('-')
  if (!yyyy || !mm || !dd) return null
  const day = reduceNumber(Number(dd))
  const month = reduceNumber(Number(mm))
  const currentYear = reduceNumber(String(year).split('').reduce((sum, d) => sum + Number(d), 0))
  return reduceNumber(day + month + currentYear)
}

function buildProfile(name, date) {
  if (!name || !date) return null
  return {
    name,
    date,
    destiny: calcDestiny(date),
    expression: calcExpression(name),
    soul: calcSoul(name),
    personality: calcPersonality(name),
    personalYear: calcPersonalYear(date),
  }
}

function compatibilityByDestiny(a, b) {
  if (!a || !b) return { score: '--', label: 'Preencha os dados', text: 'Digite os dados das duas pessoas.' }
  if (a === b) return { score: 82, label: 'Alta intensidade', text: 'Vocês vibram parecido. Isso pode gerar admiração, mas também disputa por espaço.' }
  const favorable = ['1-2','1-6','1-9','2-6','2-9','3-5','4-8','6-9','1-11','7-11']
  const difficult = ['1-4','1-7','4-5','5-9','5-11','8-11']
  const key = [a, b].sort((x, y) => x - y).join('-')
  if (favorable.includes(key)) return { score: 88, label: 'Compatibilidade favorável', text: 'Há complementaridade e chance de apoio mútuo.' }
  if (difficult.includes(key)) return { score: 62, label: 'Compatibilidade desafiadora', text: 'A conexão pode existir, mas exige maturidade, constância e diálogo.' }
  return { score: 74, label: 'Compatibilidade moderada', text: 'Pode funcionar melhor com clareza emocional e combinados bem definidos.' }
}

const meanings = {
  1: 'Liderança, independência e iniciativa.',
  2: 'Parceria, sensibilidade e diplomacia.',
  3: 'Comunicação, criatividade e expressão.',
  4: 'Estrutura, disciplina e estabilidade.',
  5: 'Liberdade, movimento e curiosidade.',
  6: 'Afeto, cuidado e responsabilidade.',
  7: 'Introspecção, estudo e espiritualidade.',
  8: 'Ambição, realização e poder material.',
  9: 'Empatia, compaixão e encerramentos.',
  11: 'Intuição, sensibilidade e inspiração.',
  22: 'Construção, realização e impacto.',
  33: 'Cura, serviço e amor expansivo.',
}

function ResultCard({ title, value, text }) {
  return (
    <div className="card small-card">
      <div className="label">{title}</div>
      <div className="big-number">{value ?? '--'}</div>
      <div className="muted">{text || 'Preencha os dados para ver o resultado.'}</div>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('perfil')
  const [name, setName] = useState('Larissa Piasecki')
  const [birthDate, setBirthDate] = useState('1982-09-17')
  const [partnerName, setPartnerName] = useState('Rodolfo Augusto Alves Pedrão')
  const [partnerBirthDate, setPartnerBirthDate] = useState('1974-10-15')
  const [email, setEmail] = useState('')
  const [selectedPlan, setSelectedPlan] = useState('premium')
  const [leadCaptured, setLeadCaptured] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [premiumUnlocked, setPremiumUnlocked] = useState(false)
  const [orders, setOrders] = useState([])

  const profile = useMemo(() => buildProfile(name, birthDate), [name, birthDate])
  const partnerProfile = useMemo(() => buildProfile(partnerName, partnerBirthDate), [partnerName, partnerBirthDate])
  const compatibility = useMemo(() => compatibilityByDestiny(profile?.destiny, partnerProfile?.destiny), [profile, partnerProfile])

  const plans = [
    { id: 'starter', name: 'Prévia Plus', price: 'R$ 19', features: ['Mapa resumido', 'Ano pessoal', '1 insight amoroso'] },
    { id: 'premium', name: 'Relatório Premium', price: 'R$ 47', features: ['5 números principais', 'Momento atual', 'Compatibilidade expandida', 'PDF e e-mail'] },
    { id: 'vip', name: 'Leitura VIP', price: 'R$ 127', features: ['Tudo do Premium', 'Áudio personalizado', 'Pergunta extra'] },
  ]

  const currentPlan = plans.find((plan) => plan.id === selectedPlan) || plans[1]

  function createOrder() {
    const order = {
      id: Date.now(),
      name,
      email: email || 'sem-email@exemplo.com',
      plan: currentPlan.name,
      price: currentPlan.price,
      date: new Date().toLocaleString('pt-BR'),
    }
    setOrders((prev) => [order, ...prev])
  }

  function generatePdfSimulation() {
    window.alert(`PDF simulado gerado para ${profile?.name || 'cliente'}.\nNa versão real, você pode conectar uma biblioteca como jsPDF.`)
  }

  return (
    <div className="page">
      <div className="container">
        <div className="hero">
          <div className="card hero-main">
            <div className="eyebrow">Numerologia cabalística</div>
            <h1>App profissional para gerar leituras e vender relatórios</h1>
            <p>Mapa numerológico, compatibilidade, captação de lead, planos e checkout simulado em um único lugar.</p>
            <div className="actions">
              <button className="btn primary" onClick={() => setLeadCaptured(true)}>Gerar leitura gratuita</button>
              <button className="btn" onClick={() => setShowCheckout(true)}>Ver oferta premium</button>
            </div>
          </div>
          <div className="card hero-side">
            <div className="label">Plano selecionado</div>
            <div className="plan-name">{currentPlan.name}</div>
            <div className="price">{currentPlan.price}</div>
            <div className="muted">Use isso como produto principal para vender no app.</div>
          </div>
        </div>

        <div className="tabs">
          <button className={tab === 'perfil' ? 'tab active' : 'tab'} onClick={() => setTab('perfil')}>Perfil</button>
          <button className={tab === 'compatibilidade' ? 'tab active' : 'tab'} onClick={() => setTab('compatibilidade')}>Compatibilidade</button>
          <button className={tab === 'negocio' ? 'tab active' : 'tab'} onClick={() => setTab('negocio')}>Negócio</button>
          <button className={tab === 'admin' ? 'tab active' : 'tab'} onClick={() => setTab('admin')}>Admin</button>
        </div>

        {tab === 'perfil' && (
          <div className="section">
            <div className="card form-card">
              <h2>Gerar mapa</h2>
              <div className="grid two">
                <div>
                  <label>Nome completo</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" />
                </div>
                <div>
                  <label>Data de nascimento</label>
                  <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="grid cards-five">
              <ResultCard title="Destino" value={profile?.destiny} text={meanings[profile?.destiny]} />
              <ResultCard title="Expressão" value={profile?.expression} text={meanings[profile?.expression]} />
              <ResultCard title="Alma" value={profile?.soul} text={meanings[profile?.soul]} />
              <ResultCard title="Personalidade" value={profile?.personality} text={meanings[profile?.personality]} />
              <ResultCard title="Ano Pessoal 2026" value={profile?.personalYear} text={meanings[profile?.personalYear]} />
            </div>
          </div>
        )}

        {tab === 'compatibilidade' && (
          <div className="section">
            <div className="grid two">
              <div className="card form-card">
                <h2>Pessoa 1</h2>
                <label>Nome completo</label>
                <input value={name} onChange={(e) => setName(e.target.value)} />
                <label>Data de nascimento</label>
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
              </div>
              <div className="card form-card">
                <h2>Pessoa 2</h2>
                <label>Nome completo</label>
                <input value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
                <label>Data de nascimento</label>
                <input type="date" value={partnerBirthDate} onChange={(e) => setPartnerBirthDate(e.target.value)} />
              </div>
            </div>

            <div className="grid three">
              <ResultCard title={profile?.name || 'Pessoa 1'} value={profile?.destiny} text={meanings[profile?.destiny]} />
              <ResultCard title={partnerProfile?.name || 'Pessoa 2'} value={partnerProfile?.destiny} text={meanings[partnerProfile?.destiny]} />
              <ResultCard title="Compatibilidade" value={compatibility.score} text={compatibility.label} />
            </div>
            <div className="card"><div className="muted">{compatibility.text}</div></div>
          </div>
        )}

        {tab === 'negocio' && (
          <div className="section">
            <div className="grid three">
              {plans.map((plan) => (
                <div className="card" key={plan.id}>
                  <div className="label">{plan.id === 'premium' ? 'Mais vendido' : 'Plano'}</div>
                  <h2>{plan.name}</h2>
                  <div className="price">{plan.price}</div>
                  <ul>
                    {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                  <button className="btn primary full" onClick={() => { setSelectedPlan(plan.id); setShowCheckout(true) }}>Escolher plano</button>
                </div>
              ))}
            </div>

            <div className="grid two">
              <div className="card">
                <h2>Prévia grátis</h2>
                <p className="muted">Capture o lead antes de mostrar a leitura completa.</p>
                <label>E-mail</label>
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@email.com" />
                <button className="btn primary full" onClick={() => setLeadCaptured(true)}>Capturar lead</button>
                {leadCaptured && <div className="success">Lead capturado com sucesso. Agora ofereça o relatório completo.</div>}
              </div>
              <div className="card">
                <h2>Estratégia de venda</h2>
                <ul>
                  <li>Entrada gratuita para gerar curiosidade</li>
                  <li>Produto principal com ticket entre R$ 37 e R$ 67</li>
                  <li>Upsell de compatibilidade ou áudio personalizado</li>
                  <li>Retargeting por WhatsApp ou e-mail</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'admin' && (
          <div className="section">
            <div className="grid two">
              <div className="card">
                <h2>Painel de pedidos</h2>
                {orders.length === 0 ? <p className="muted">Nenhum pedido ainda.</p> : orders.map((order) => (
                  <div className="order" key={order.id}>
                    <div><strong>Nome:</strong> {order.name}</div>
                    <div><strong>E-mail:</strong> {order.email}</div>
                    <div><strong>Plano:</strong> {order.plan}</div>
                    <div><strong>Valor:</strong> {order.price}</div>
                    <div><strong>Data:</strong> {order.date}</div>
                  </div>
                ))}
              </div>
              <div className="card">
                <h2>Entrega</h2>
                <p className="muted">Simulação de geração de PDF do relatório pago.</p>
                <button className="btn primary" onClick={generatePdfSimulation}>Gerar PDF da leitura</button>
              </div>
            </div>
          </div>
        )}

        {showCheckout && (
          <div className="overlay">
            <div className="modal card">
              <div className="modal-head">
                <div>
                  <div className="label">Checkout simulado</div>
                  <h2>{currentPlan.name} • {currentPlan.price}</h2>
                </div>
                <button className="btn" onClick={() => setShowCheckout(false)}>Fechar</button>
              </div>
              <p className="muted">Aqui você pode conectar Stripe, Mercado Pago ou Hotmart.</p>
              <label>E-mail do cliente</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@email.com" />
              <div className="card nested">
                <div className="label">Inclui</div>
                <ul>
                  {currentPlan.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>
              <button className="btn primary full" onClick={() => { setPremiumUnlocked(true); createOrder(); setShowCheckout(false) }}>
                Simular pagamento aprovado
              </button>
            </div>
          </div>
        )}

        <div className="footer card">
          <div>
            <h2>Próximo passo</h2>
            <p className="muted">Publique esse projeto no Vercel e depois conecte um pagamento real.</p>
          </div>
          <div className="status-row">
            <span className="badge">{premiumUnlocked ? 'Venda simulada ativa' : 'Checkout pronto'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
