import { useState, useMemo } from 'react'

function fmtBRL(v) {
  return 'R$\u00a0' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 })
}

const CATEGORIAS = ['Receita membros','Receita convidados','Café + aluguel espaço','Material gráfico','Pagamento convidados','Outras despesas']

const TAG_COLORS = {
  'Receita membros':      { bg:'#E1F5EE', color:'#085041' },
  'Receita convidados':   { bg:'#E6F1FB', color:'#0C447C' },
  'Café + aluguel espaço':{ bg:'#FCEBEB', color:'#791F1F' },
  'Material gráfico':     { bg:'#FAEEDA', color:'#633806' },
  'Pagamento convidados': { bg:'#FCEBEB', color:'#791F1F' },
  'Outras despesas':      { bg:'#EEEDFE', color:'#3C3489' },
}

export default function Lancamentos({ months }) {
  const [filterMes, setFilterMes] = useState('')
  const [filterTipo, setFilterTipo] = useState('')
  const [filterCat, setFilterCat] = useState('')

  const all = useMemo(() => {
    const items = []
    months.forEach(m => (m.data.lancamentos||[]).forEach(l => items.push({ ...l, mes: m.mes })))
    return items
  }, [months])

  const meses = [...new Set(months.map(m => m.mes))]
  const filtered = all
    .filter(l => !filterMes || l.mes === filterMes)
    .filter(l => !filterTipo || l.tipo === filterTipo)
    .filter(l => !filterCat || l.categoria === filterCat)

  const selStyle = { fontSize:12, padding:'5px 8px', borderRadius:6, border:'1px solid #ddd', background:'#fff', color:'#333' }

  return (
    <div style={{ maxWidth:800 }}>
      <div style={{ background:'#fff', border:'1px solid #e8e8e8', borderRadius:10, padding:'1rem' }}>
        <div style={{ display:'flex', gap:6, marginBottom:'1rem', flexWrap:'wrap', alignItems:'center' }}>
          <select value={filterMes} onChange={e => setFilterMes(e.target.value)} style={selStyle}>
            <option value="">Todos os meses</option>
            {meses.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filterTipo} onChange={e => setFilterTipo(e.target.value)} style={selStyle}>
            <option value="">Todos os tipos</option>
            <option value="Receita">Receitas</option>
            <option value="Despesa">Despesas</option>
          </select>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={selStyle}>
            <option value="">Todas as categorias</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <span style={{ fontSize:11, color:'#bbb', marginLeft:'auto' }}>{filtered.length} lançamento{filtered.length!==1?'s':''}</span>
        </div>

        {filtered.length === 0
          ? <div style={{ textAlign:'center', padding:'2rem', color:'#aaa' }}>
              <i className="ti ti-inbox" style={{ fontSize:28, display:'block', marginBottom:8 }} />
              <p style={{ fontSize:13 }}>Nenhum lançamento encontrado.</p>
            </div>
          : <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12, tableLayout:'fixed' }}>
                <thead>
                  <tr>
                    <th style={{ width:60, padding:'7px 8px', textAlign:'left', color:'#aaa', borderBottom:'1px solid #ebebea', fontWeight:600, fontSize:10, textTransform:'uppercase', letterSpacing:'.04em' }}>Mês</th>
                    <th style={{ width:68, padding:'7px 8px', textAlign:'left', color:'#aaa', borderBottom:'1px solid #ebebea', fontWeight:600, fontSize:10, textTransform:'uppercase' }}>Data</th>
                    <th style={{ padding:'7px 8px', textAlign:'left', color:'#aaa', borderBottom:'1px solid #ebebea', fontWeight:600, fontSize:10, textTransform:'uppercase' }}>Descrição</th>
                    <th style={{ width:130, padding:'7px 8px', textAlign:'left', color:'#aaa', borderBottom:'1px solid #ebebea', fontWeight:600, fontSize:10, textTransform:'uppercase' }}>Categoria</th>
                    <th style={{ width:88, padding:'7px 8px', textAlign:'right', color:'#aaa', borderBottom:'1px solid #ebebea', fontWeight:600, fontSize:10, textTransform:'uppercase' }}>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l, i) => {
                    const tc = TAG_COLORS[l.categoria] || { bg:'#F5F5F3', color:'#555' }
                    return (
                      <tr key={i} style={{ borderBottom:'1px solid #ebebea' }}>
                        <td style={{ padding:'8px 8px', color:'#333', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{l.mes}</td>
                        <td style={{ padding:'8px 8px', color:'#aaa', whiteSpace:'nowrap' }}>{l.data||'—'}</td>
                        <td style={{ padding:'8px 8px', color:'#333', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{l.descricao}</td>
                        <td style={{ padding:'8px 8px' }}>
                          <span style={{ fontSize:11, padding:'2px 7px', borderRadius:20, fontWeight:500, background:tc.bg, color:tc.color, whiteSpace:'nowrap' }}>
                            {l.categoria||'—'}
                          </span>
                        </td>
                        <td style={{ padding:'8px 8px', textAlign:'right', fontWeight:500, whiteSpace:'nowrap', color:l.tipo==='Receita'?'#0F6E56':'#A32D2D' }}>
                          {fmtBRL(l.valor)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  )
}
