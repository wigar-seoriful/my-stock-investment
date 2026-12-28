import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@supabase/supabase-js'
import { Activity, ArrowDownToLine, ArrowUpFromLine, BarChart3, BriefcaseBusiness, LogOut, Plus, RefreshCw, Search, ShieldCheck, Trash2, TrendingUp, Wallet } from 'lucide-react'
import './style.css'

const url = import.meta.env.VITE_SUPABASE_URL
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = url && anon ? createClient(url, anon) : null

function App() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState('watchlist')
  const [watchlist, setWatchlist] = useState([])
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [stock, setStock] = useState({ market: 'KR', ticker: '', company_name: '', target_price: '', memo: '' })
  const [trade, setTrade] = useState({ market: 'KR', ticker: '', company_name: '', trade_type: 'BUY', trade_date: new Date().toISOString().slice(0,10), quantity: '', price: '', fee: '0', currency: 'KRW', memo: '' })

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) loadData()
    else { setWatchlist([]); setTrades([]) }
  }, [session])

  async function loadData() {
    if (!supabase || !session) return
    setLoading(true); setNotice('')
    const [w, t] = await Promise.all([
      supabase.from('watchlist').select('*').order('created_at', { ascending: false }),
      supabase.from('transactions').select('*').order('trade_date', { ascending: false })
    ])
    if (w.error || t.error) setNotice(w.error?.message || t.error?.message || '데이터를 불러오지 못했습니다.')
    else { setWatchlist(w.data || []); setTrades(t.data || []) }
    setLoading(false)
  }

  async function authenticate(e) {
    e.preventDefault(); setNotice('')
    if (!supabase) return
    const result = authMode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })
    if (result.error) setNotice(result.error.message)
    else if (authMode === 'signup' && !result.data.session) setNotice('가입 확인 메일을 보냈습니다. 이메일 인증 후 로그인하세요.')
    else setNotice('로그인되었습니다.')
  }

  async function addStock(e) {
    e.preventDefault()
    if (!stock.ticker.trim()) return setNotice('종목코드 또는 티커를 입력하세요.')
    const { error } = await supabase.from('watchlist').insert({
      user_id: session.user.id, market: stock.market, ticker: stock.ticker.trim().toUpperCase(),
      company_name: stock.company_name.trim() || null,
      target_price: stock.target_price ? Number(stock.target_price) : null, memo: stock.memo || null
    })
    if (error) setNotice(error.message)
    else { setStock({ market: stock.market, ticker: '', company_name: '', target_price: '', memo: '' }); setNotice('관심종목을 저장했습니다.'); loadData() }
  }

  async function addTrade(e) {
    e.preventDefault()
    if (!trade.ticker.trim() || !trade.quantity || !trade.price) return setNotice('종목코드, 수량, 가격을 입력하세요.')
    const { error } = await supabase.from('transactions').insert({
      user_id: session.user.id, market: trade.market, ticker: trade.ticker.trim().toUpperCase(),
      company_name: trade.company_name.trim() || null, trade_type: trade.trade_type,
      trade_date: trade.trade_date, quantity: Number(trade.quantity), price: Number(trade.price),
      fee: Number(trade.fee || 0), currency: trade.currency, memo: trade.memo || null
    })
    if (error) setNotice(error.message)
    else { setTrade({ ...trade, ticker: '', company_name: '', quantity: '', price: '', fee: '0', memo: '' }); setNotice('거래 기록을 저장했습니다.'); loadData() }
  }

  async function removeRow(table, id) {
    if (!confirm('이 기록을 삭제할까요?')) return
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) setNotice(error.message); else loadData()
  }

  const filtered = useMemo(() => watchlist.filter(x => `${x.ticker} ${x.company_name || ''}`.toLowerCase().includes(query.toLowerCase())), [watchlist, query])
  const investedCount = watchlist.length
  const buyCount = trades.filter(x => x.trade_type === 'BUY').length
  const sellCount = trades.filter(x => x.trade_type === 'SELL').length

  if (!authReady) return <div className="center">불러오는 중…</div>
  if (!supabase) return <div className="setup"><h1>연결 설정이 필요합니다</h1><p>Vercel 환경변수에 Supabase URL과 Publishable key를 등록한 뒤 다시 배포해 주세요.</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_ANON_KEY</code></div>

  if (!session) return <main className="auth-wrap"><section className="auth-card">
    <div className="brand-mark"><TrendingUp size={25}/></div><p className="eyebrow">PERSONAL INVESTMENT WORKSPACE</p>
    <h1>나의 주식 투자 노트</h1><p className="muted">PC와 모바일에서 같은 계정으로 이어서 관리하세요.</p>
    <form onSubmit={authenticate} className="form-stack">
      <label>이메일<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="이메일 주소" required /></label>
      <label>비밀번호<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="8자 이상 권장" minLength="6" required /></label>
      <button className="primary wide">{authMode === 'login' ? '로그인' : '회원가입'}</button>
    </form>
    <button className="text-button" onClick={()=>{setAuthMode(authMode==='login'?'signup':'login');setNotice('')}}>{authMode==='login'?'처음이신가요? 회원가입':'이미 계정이 있나요? 로그인'}</button>
    {notice && <p className="notice">{notice}</p>}
    <div className="secure"><ShieldCheck size={15}/> 개인 계정별 데이터 보호</div>
  </section></main>

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark small"><TrendingUp size={20}/></div><div><b>나의 주식 투자 노트</b><small>LONG-TERM INVESTING</small></div></div>
      <div className="user-area"><span>{session.user.email}</span><button className="icon-button" title="새로고침" onClick={loadData}><RefreshCw size={17}/></button><button className="icon-button" title="로그아웃" onClick={()=>supabase.auth.signOut()}><LogOut size={17}/></button></div>
    </header>
    <main className="content">
      <div className="welcome"><div><p className="eyebrow">MY INVESTMENT DASHBOARD</p><h1>투자 현황</h1><p className="muted">기록은 클라우드에 저장되어 다른 기기에서도 이어집니다.</p></div><div className="sync"><span className="dot"></span> 클라우드 연결됨</div></div>
      <section className="stats">
        <div className="stat-card"><div className="stat-icon"><BriefcaseBusiness size={19}/></div><span>관심종목</span><strong>{investedCount}<small>개</small></strong></div>
        <div className="stat-card"><div className="stat-icon"><ArrowDownToLine size={19}/></div><span>매수 기록</span><strong>{buyCount}<small>건</small></strong></div>
        <div className="stat-card"><div className="stat-icon"><ArrowUpFromLine size={19}/></div><span>매도 기록</span><strong>{sellCount}<small>건</small></strong></div>
      </section>
      <nav className="tabs"><button className={tab==='watchlist'?'active':''} onClick={()=>setTab('watchlist')}><BriefcaseBusiness size={17}/> 관심종목</button><button className={tab==='trades'?'active':''} onClick={()=>setTab('trades')}><Activity size={17}/> 매매 기록</button></nav>
      {notice && <div className="notice banner">{notice}<button onClick={()=>setNotice('')}>닫기</button></div>}
      {tab==='watchlist' ? <section className="panel">
        <div className="panel-head"><div><h2>관심종목 관리</h2><p className="muted">분석하고 싶은 한국·미국 종목을 등록하세요.</p></div><div className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="종목 검색"/></div></div>
        <form className="entry-grid" onSubmit={addStock}>
          <label>시장<select value={stock.market} onChange={e=>setStock({...stock,market:e.target.value})}><option value="KR">한국</option><option value="US">미국</option></select></label>
          <label>종목코드 / 티커<input value={stock.ticker} onChange={e=>setStock({...stock,ticker:e.target.value})} placeholder="예: 005930 / AAPL" required/></label>
          <label>종목명<input value={stock.company_name} onChange={e=>setStock({...stock,company_name:e.target.value})} placeholder="삼성전자 / Apple"/></label>
          <label>목표가격<input type="number" value={stock.target_price} onChange={e=>setStock({...stock,target_price:e.target.value})} placeholder="선택 입력"/></label>
          <label className="memo-field">메모<input value={stock.memo} onChange={e=>setStock({...stock,memo:e.target.value})} placeholder="관찰 포인트"/></label>
          <button className="primary add-btn"><Plus size={17}/> 종목 추가</button>
        </form>
        <div className="table-wrap"><table><thead><tr><th>시장</th><th>종목</th><th>목표가격</th><th>메모</th><th></th></tr></thead><tbody>
          {filtered.map(x=><tr key={x.id}><td><span className="market">{x.market==='KR'?'한국':'미국'}</span></td><td><b>{x.company_name || x.ticker}</b><small className="sub">{x.ticker}</small></td><td>{x.target_price ? Number(x.target_price).toLocaleString() : '—'}</td><td>{x.memo || '—'}</td><td><button className="delete" onClick={()=>removeRow('watchlist',x.id)}><Trash2 size={16}/></button></td></tr>)}
          {!filtered.length && <tr><td colSpan="5" className="empty">{loading?'불러오는 중…':'등록된 종목이 없습니다. 위에서 첫 종목을 추가하세요.'}</td></tr>}
        </tbody></table></div>
      </section> : <section className="panel">
        <div className="panel-head"><div><h2>매매 기록</h2><p className="muted">매수와 매도 내역을 날짜별로 기록합니다.</p></div></div>
        <form className="entry-grid trade-grid" onSubmit={addTrade}>
          <label>시장<select value={trade.market} onChange={e=>setTrade({...trade,market:e.target.value,currency:e.target.value==='KR'?'KRW':'USD'})}><option value="KR">한국</option><option value="US">미국</option></select></label>
          <label>매매<select value={trade.trade_type} onChange={e=>setTrade({...trade,trade_type:e.target.value})}><option value="BUY">매수</option><option value="SELL">매도</option></select></label>
          <label>종목코드 / 티커<input value={trade.ticker} onChange={e=>setTrade({...trade,ticker:e.target.value})} placeholder="005930 / AAPL" required/></label>
          <label>종목명<input value={trade.company_name} onChange={e=>setTrade({...trade,company_name:e.target.value})} placeholder="선택 입력"/></label>
          <label>거래일<input type="date" value={trade.trade_date} onChange={e=>setTrade({...trade,trade_date:e.target.value})}/></label>
          <label>수량<input type="number" step="any" min="0.000001" value={trade.quantity} onChange={e=>setTrade({...trade,quantity:e.target.value})} required/></label>
          <label>가격<input type="number" step="any" min="0" value={trade.price} onChange={e=>setTrade({...trade,price:e.target.value})} required/></label>
          <label>수수료<input type="number" step="any" min="0" value={trade.fee} onChange={e=>setTrade({...trade,fee:e.target.value})}/></label>
          <label>통화<select value={trade.currency} onChange={e=>setTrade({...trade,currency:e.target.value})}><option value="KRW">KRW</option><option value="USD">USD</option></select></label>
          <label className="memo-field">메모<input value={trade.memo} onChange={e=>setTrade({...trade,memo:e.target.value})} placeholder="매매 근거"/></label>
          <button className="primary add-btn"><Plus size={17}/> 기록 저장</button>
        </form>
        <div className="table-wrap"><table><thead><tr><th>일자</th><th>시장</th><th>종목</th><th>구분</th><th>수량</th><th>가격</th><th>통화</th><th></th></tr></thead><tbody>
          {trades.map(x=><tr key={x.id}><td>{x.trade_date}</td><td>{x.market==='KR'?'한국':'미국'}</td><td><b>{x.company_name||x.ticker}</b><small className="sub">{x.ticker}</small></td><td><span className={x.trade_type==='BUY'?'buy':'sell'}>{x.trade_type==='BUY'?'매수':'매도'}</span></td><td>{Number(x.quantity).toLocaleString()}</td><td>{Number(x.price).toLocaleString()}</td><td>{x.currency}</td><td><button className="delete" onClick={()=>removeRow('transactions',x.id)}><Trash2 size={16}/></button></td></tr>)}
          {!trades.length && <tr><td colSpan="8" className="empty">아직 매매 기록이 없습니다.</td></tr>}
        </tbody></table></div>
      </section>}
      <footer><ShieldCheck size={15}/> 로그인한 사용자 본인의 데이터만 조회·수정할 수 있도록 보호됩니다. <span>투자 판단을 위한 기록 도구이며 매매 권유가 아닙니다.</span></footer>
    </main>
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
