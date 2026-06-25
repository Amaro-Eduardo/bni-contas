import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Lancamentos from './components/Lancamentos'
import Importar from './components/Importar'
import Config from './components/Config'
import Logo from './components/Logo'
import './index.css'
import * as XLSX from 'xlsx'

function sortMes(mes) {
  const mm = { jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12 }
  const [m, y] = mes.toLowerCase().split('/')
  return parseInt(y) * 100 + (mm[m] || 0)
}

export default function App() {
  const [user, setUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [tab, setTab] = useState('dashboard')
  const [months, setMonths] = useState([])
  const [loadingMonths, setLoadingMonths] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthChecked(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const loadMonths = useCallback(async () => {
    if (!user) return
    setLoadingMonths(true)
    const { data, error } = await supabase
      .from('meses').select('*').eq('user_id', user.id)
    if (!error && data) {
      setMonths([...data].sort((a, b) => sortMes(a.mes) - sortMes(b.mes)))
    }
    setLoadingMonths(false)
  }, [user])

  const loadConfig = useCallback(async () => {
    if (!user) return
    const { data } = await supabase
      .from('configs').select('logo_url').eq('user_id', user.id).single()
    if (data?.logo_url) setLogoUrl(data.logo_url)
  }, [user])

  useEffect(() => {
    if (user) { loadMonths(); loadConfig() }
  }, [user, loadMonths, loadConfig])

  async function handleLogout() {
    await supabase.auth.signOut()
    setMonths([]); setLogoUrl(''); setTab('dashboard')
  }

  function exportExcel() {
    if (!months.length) { alert('Nenhum dado para exportar.'); return }
    const wb = XLSX.utils.book_new()
    const resumo = [['Mês','Período','Saldo Inicial','Receita Membros','Receita Convidados','Total Receitas','Café + Aluguel','Material Gráfico','Pag. Convidados','Outras Despesas','Total Despesas','Resultado','Saldo Final']]
    months.forEach(m => {
      const d = m.data
      resumo.push([m.mes, d.periodo||'', d.saldo_inicial, d.rec_membros||0, d.rec_convidados||0, d.receitas, d.desp_cafe||0, d.desp_grafico||0, d.desp_convidados||0, d.desp_outras||0, d.despesas, d.resultado, d.saldo_final])
    })
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(resumo), 'DFC por Mês')
    const lanc = [['Mês','Data','Descrição','Tipo','Categoria','Valor']]
    months.forEach(m => (m.data.lancamentos||[]).forEach(l =>
      lanc.push([m.mes, l.data, l.descricao, l.tipo, l.categoria||'', l.valor])
    ))
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lanc), 'Lançamentos')
    XLSX.writeFile(wb, 'prestacao_contas_bni.xlsx')
  }

  async function exportPDF() {
    const { default: html2canvas } = await import('html2canvas')
    const { jsPDF } = await import('jspdf')
    setTab('dashboard')
    await new Promise(r => setTimeout(r, 400))
    const el = document.getElementById('main-content')
    const canvas = await html2canvas(el, { scale: 1.5, backgroundColor: '#F5F5F3' })
    const pdf = new jsPDF('p', 'mm', 'a4')
    const w = pdf.internal.pageSize.getWidth()
    const h = (canvas.height / canvas.width) * w
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, h)
    pdf.save('prestacao_contas_bni.pdf')
  }

  if (!authChecked) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'#F5F5F3' }}>
        <div style={{ width:24, height:24, border:'2px solid #CC0000', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      </div>
    )
  }

  if (!user) return <Login onLogin={setUser} />

  const tabs = ['dashboard','lancamentos','importar','config']
  const tabLabels = { dashboard:'Dashboard', lancamentos:'Lançamentos', importar:'Importar PDF', config:'Configurações' }

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'#F5F5F3' }}>
      <div style={{
        background:'#CC0000', padding:'0 1.5rem', height:52,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        position:'sticky', top:0, zIndex:10
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ background:'#fff', borderRadius:5, padding:'4px 8px', height:32, display:'flex', alignItems:'center' }}>
            <Logo url={logoUrl} height={22} />
          </div>
          <div>
            <div style={{ fontSize:13, fontWeight:500, color:'#fff' }}>Prestação de Contas</div>
            <div style={{ fontSize:11, color:'rgba(255,255,255,0.7)' }}>{user.email}</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {['Excel','PDF'].map((label, i) => (
            <button key={label} onClick={i===0?exportExcel:exportPDF} style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'5px 10px', fontSize:12, borderRadius:6, border:'1px solid rgba(255,255,255,0.35)', background:'rgba(255,255,255,0.15)', color:'#fff', cursor:'pointer' }}>
              <i className={`ti ti-file-${i===0?'spreadsheet':'type-pdf'}`} /> {label}
            </button>
          ))}
          <button onClick={handleLogout} style={{ display:'inline-flex', alignItems:'center', padding:'5px 10px', fontSize:12, borderRadius:6, border:'1px solid rgba(255,255,255,0.35)', background:'rgba(255,255,255,0.15)', color:'#fff', cursor:'pointer' }}>
            <i className="ti ti-logout" />
          </button>
        </div>
      </div>

      <div style={{ background:'#fff', borderBottom:'1px solid #e8e8e8', padding:'0 1.5rem', display:'flex' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'10px 16px', fontSize:13, cursor:'pointer',
            color: tab===t ? '#CC0000' : '#888',
            borderBottom: tab===t ? '2px solid #CC0000' : '2px solid transparent',
            marginBottom:-1, background:'none', border:'none',
            borderBottom: tab===t ? '2px solid #CC0000' : '2px solid transparent',
            fontWeight: tab===t ? 500 : 400
          }}>
            {tabLabels[t]}
          </button>
        ))}
      </div>

      <div id="main-content" style={{ flex:1, padding:'1.5rem' }}>
        {loadingMonths
          ? <div style={{ textAlign:'center', padding:'3rem', color:'#888' }}>Carregando...</div>
          : tab==='dashboard' ? <Dashboard months={months} />
          : tab==='lancamentos' ? <Lancamentos months={months} />
          : tab==='importar' ? <Importar userId={user.id} months={months} onImported={loadMonths} />
          : <Config userId={user.id} logoUrl={logoUrl} onLogoUpdate={setLogoUrl} />
        }
      </div>
    </div>
  )
}
