function fmtBRL(v) {
  return 'R$\u00a0' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 })
}

const s = {
  card: { background:'#fff', border:'1px solid #e8e8e8', borderRadius:10, padding:'1rem', marginBottom:'1rem' },
  slabel: { fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'.06em', color:'#aaa', marginBottom:10 },
  kpiGrid: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:'1rem' },
  kpi: { background:'#F5F5F3', borderRadius:8, padding:12 },
}

export default function Dashboard({ months }) {
  if (!months.length) {
    return (
      <div style={{ textAlign:'center', padding:'4rem 1rem', color:'#888' }}>
        <i className="ti ti-inbox" style={{ fontSize:40, color:'#ccc', display:'block', marginBottom:12 }} />
        <p style={{ fontSize:14 }}>Nenhum relatório importado ainda.</p>
        <p style={{ marginTop:6, fontSize:13 }}>Vá em <strong>Importar PDF</strong> para adicionar o primeiro mês.</p>
      </div>
    )
  }

  const last = months[months.length - 1].data
  const totalRec = months.reduce((a, m) => a + m.data.receitas, 0)
  const totalDesp = months.reduce((a, m) => a + m.data.despesas, 0)
  const maxVal = Math.max(...months.map(m => Math.max(m.data.receitas, m.data.despesas)), 1)
  const maxRes = Math.max(...months.map(m => Math.abs(m.data.resultado)), 1)

  return (
    <div style={{ maxWidth:800 }}>
      <div style={s.kpiGrid}>
        <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Saldo atual</div><div style={{ fontSize:17, fontWeight:600, color: last.saldo_final>=0?'#0F6E56':'#A32D2D' }}>{fmtBRL(last.saldo_final)}</div><div style={{ fontSize:10, color:'#bbb', marginTop:2 }}>Após {last.mes}</div></div>
        <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Resultado do mês</div><div style={{ fontSize:17, fontWeight:600, color: last.resultado>=0?'#0F6E56':'#A32D2D' }}>{last.resultado>=0?'+':''}{fmtBRL(last.resultado)}</div><div style={{ fontSize:10, color:'#bbb', marginTop:2 }}>{last.mes}</div></div>
        <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Total receitas (acum.)</div><div style={{ fontSize:17, fontWeight:600, color:'#0F6E56' }}>{fmtBRL(totalRec)}</div><div style={{ fontSize:10, color:'#bbb', marginTop:2 }}>{months.length} mês(es)</div></div>
        <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Total despesas (acum.)</div><div style={{ fontSize:17, fontWeight:600, color:'#A32D2D' }}>{fmtBRL(totalDesp)}</div><div style={{ fontSize:10, color:'#bbb', marginTop:2 }}>{months.length} mês(es)</div></div>
      </div>

      <div style={s.card}>
        <div style={s.slabel}>DFC — {last.mes}</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
          <div style={{ background:'#F5F5F3', borderRadius:8, padding:12 }}>
            <div style={{ fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'.05em', color:'#0F6E56', marginBottom:8 }}>Receitas</div>
            {[
              ['Receita membros', last.rec_membros||0],
              ['Receita convidados', last.rec_convidados||0],
            ].map(([label, val]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid #ebebea', fontSize:12, color:'#555' }}>
                <span>{label}</span><span style={{ fontWeight:500, color:'#0F6E56' }}>{fmtBRL(val)}</span>
              </div>
            ))}
            <div style={{ display:'flex', justifyContent:'space-between', padding:'7px 0 0', marginTop:4, borderTop:'1.5px solid #ddd', fontSize:13, fontWeight:600 }}>
              <span style={{ color:'#888' }}>Total receitas</span><span style={{ color:'#0F6E56' }}>{fmtBRL(last.receitas)}</span>
            </div>
          </div>
          <div style={{ background:'#F5F5F3', borderRadius:8, padding:12 }}>
            <div style={{ fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'.05em', color:'#A32D2D', marginBottom:8 }}>Despesas</div>
            {[
              ['Café + aluguel espaço', last.desp_cafe||0],
              ['Material gráfico', last.desp_grafico||0],
              ['Pagamento convidados', last.desp_convidados||0],
              ['Outras despesas', last.desp_outras||0],
            ].map(([label, val]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid #ebebea', fontSize:12, color:'#555' }}>
                <span>{label}</span><span style={{ fontWeight:500, color:'#A32D2D' }}>{fmtBRL(val)}</span>
              </div>
            ))}
            <div style={{ display:'flex', justifyContent:'space-between', padding:'7px 0 0', marginTop:4, borderTop:'1.5px solid #ddd', fontSize:13, fontWeight:600 }}>
              <span style={{ color:'#888' }}>Total despesas</span><span style={{ color:'#A32D2D' }}>{fmtBRL(last.despesas)}</span>
            </div>
          </div>
        </div>
        <div style={{ background:'#F5F5F3', borderRadius:8, padding:12 }}>
          {[
            ['Saldo inicial', last.saldo_inicial, '#854F0B'],
            ['Resultado do mês', (last.resultado>=0?'+':'')+fmtBRL(last.resultado), last.resultado>=0?'#0F6E56':'#A32D2D'],
          ].map(([label, val, color]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid #e0e0e0', fontSize:13, color:'#555' }}>
              <span>{label}</span><span style={{ fontWeight:500, color }}>{typeof val === 'number' ? fmtBRL(val) : val}</span>
            </div>
          ))}
          <div style={{ display:'flex', justifyContent:'space-between', padding:'8px 0 0', marginTop:4, borderTop:'1.5px solid #ddd', fontSize:14, fontWeight:600 }}>
            <span>Saldo final</span><span style={{ color:'#0F6E56' }}>{fmtBRL(last.saldo_final)}</span>
          </div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        <div style={{ ...s.card, marginBottom:0 }}>
          <div style={s.slabel}>Receitas vs despesas</div>
          <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:90, marginBottom:6 }}>
            {months.map((m, i) => {
              const hR = Math.round((m.data.receitas/maxVal)*86)
              const hD = Math.round((m.data.despesas/maxVal)*86)
              return (
                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3 }}>
                  <div style={{ display:'flex', alignItems:'flex-end', gap:2 }}>
                    <div style={{ width:13, height:hR, background:'#1D9E75', borderRadius:'2px 2px 0 0', minHeight:3 }} title={fmtBRL(m.data.receitas)} />
                    <div style={{ width:13, height:hD, background:'#E24B4A', borderRadius:'2px 2px 0 0', minHeight:3 }} title={fmtBRL(m.data.despesas)} />
                  </div>
                  <div style={{ fontSize:10, color:'#bbb', textAlign:'center' }}>{m.mes.replace('/','/\n')}</div>
                </div>
              )
            })}
          </div>
          <div style={{ display:'flex', gap:10, fontSize:11, color:'#888' }}>
            <span><span style={{ display:'inline-block', width:7, height:7, borderRadius:'50%', background:'#1D9E75', marginRight:3 }}/>Receitas</span>
            <span><span style={{ display:'inline-block', width:7, height:7, borderRadius:'50%', background:'#E24B4A', marginRight:3 }}/>Despesas</span>
          </div>
        </div>

        <div style={{ ...s.card, marginBottom:0 }}>
          <div style={s.slabel}>Histórico</div>
          {[...months].reverse().map((m, i) => {
            const pct = Math.round((Math.abs(m.data.resultado)/maxRes)*100)
            const isPos = m.data.resultado >= 0
            return (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 0', borderBottom:'1px solid #ebebea' }}>
                <div style={{ fontSize:12, fontWeight:500, color:'#333', minWidth:68 }}>{m.mes}</div>
                <div style={{ flex:1, background:'#ebebea', borderRadius:3, height:6, overflow:'hidden' }}>
                  <div style={{ height:6, width:pct+'%', background:isPos?'#1D9E75':'#E24B4A', borderRadius:3 }} />
                </div>
                <div style={{ fontSize:11, color:'#aaa', minWidth:80, textAlign:'right' }}>{fmtBRL(m.data.receitas)}</div>
                <div style={{ fontSize:12, fontWeight:500, minWidth:76, textAlign:'right', color:isPos?'#0F6E56':'#A32D2D' }}>
                  {isPos?'+':''}{fmtBRL(m.data.resultado)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
