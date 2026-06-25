import { useState } from 'react'
import { supabase } from '../supabase'

function fmtBRL(v) {
  return 'R$\u00a0' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 })
}

export default function Importar({ userId, onImported, months }) {
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [processingMsg, setProcessingMsg] = useState('')
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  function toBase64(file) {
    return new Promise((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(r.result.split(',')[1])
      r.onerror = () => rej(new Error('Leitura falhou'))
      r.readAsDataURL(file)
    })
  }

  async function processFile(file) {
    if (!file || file.type !== 'application/pdf') { alert('Selecione um arquivo PDF.'); return }
    setPreview(null)
    setProcessing(true)
    setProcessingMsg('Lendo PDF...')
    try {
      const b64 = await toBase64(file)
      setProcessingMsg('Extraindo e categorizando dados...')
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 2000,
          system: `Você é um extrator de dados financeiros para grupos BNI. Analise o PDF e retorne APENAS JSON válido, sem markdown, sem texto extra.

Formato exato:
{
  "mes": "Jun/2026",
  "periodo": "01/06/2026 a 25/06/2026",
  "saldo_inicial": 3994.74,
  "receitas": 6669.00,
  "rec_membros": 6237.25,
  "rec_convidados": 431.75,
  "despesas": 5642.77,
  "desp_cafe": 4500.00,
  "desp_grafico": 132.80,
  "desp_convidados": 750.00,
  "desp_outras": 259.97,
  "saldo_final": 5020.97,
  "resultado": 1026.23,
  "lancamentos": [
    {"data":"01/06/2026","descricao":"Contribuição BNI de João Silva ref. Mai/2026","tipo":"Receita","categoria":"Receita membros","valor":247.00},
    {"data":"08/06/2026","descricao":"Reuniões 12,19,26/06","tipo":"Despesa","categoria":"Café + aluguel espaço","valor":4500.00}
  ]
}

REGRAS DE EXTRAÇÃO:
- receitas: soma do campo "Resultado" (já descontada a tarifa)
- rec_membros: soma das "Contribuições" de membros
- rec_convidados: soma das "Inscrições" de convidados
- despesas: soma absoluta do "Valor Pago"
- desp_cafe: despesas com reuniões, café, aluguel de espaço
- desp_grafico: impressões, material gráfico
- desp_convidados: pagamento de convidados
- desp_outras: demais despesas (decoração, fórum, etc)
- resultado = saldo_final - saldo_inicial
- mes: "Jun/2026" para junho de 2026

CATEGORIAS DOS LANÇAMENTOS:
- Receita → categoria: "Receita membros" (contribuições) ou "Receita convidados" (inscrições)
- Despesa → categoria: "Café + aluguel espaço", "Material gráfico", "Pagamento convidados", ou "Outras despesas"`,
          messages: [{
            role: 'user',
            content: [
              { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: b64 } },
              { type: 'text', text: 'Extraia e categorize todos os dados financeiros deste relatório LeadTeams.' }
            ]
          }]
        })
      })
      const json = await resp.json()
      if (json.error) throw new Error(json.error.message)
      const text = json.content.find(c => c.type === 'text')?.text || ''
      const clean = text.replace(/```json|```/g, '').trim()
      setProcessing(false)
      setPreview(JSON.parse(clean))
    } catch (e) {
      setProcessing(false)
      alert('Erro ao processar PDF: ' + e.message)
    }
  }

  async function confirmImport() {
    if (!preview) return
    setSaving(true)
    const existing = months.find(m => m.mes === preview.mes)
    let error
    if (existing) {
      const res = await supabase.from('meses').update({ data: preview }).eq('id', existing.id)
      error = res.error
    } else {
      const res = await supabase.from('meses').insert({ user_id: userId, mes: preview.mes, data: preview })
      error = res.error
    }
    setSaving(false)
    if (error) { alert('Erro ao salvar: ' + error.message); return }
    setPreview(null)
    onImported()
  }

  const s = { card: { background:'#fff', border:'1px solid #e8e8e8', borderRadius:10, padding:'1rem', marginBottom:'1rem' }, slabel: { fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'.06em', color:'#aaa', marginBottom:10 }, kpiGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:8, marginBottom:'1rem' }, kpi: { background:'#F5F5F3', borderRadius:8, padding:12 } }

  return (
    <div style={{ maxWidth:680 }}>
      <div style={s.card}>
        <div style={s.slabel}>Importar relatório do LeadTeams</div>
        <p style={{ fontSize:13, color:'#888', marginBottom:'1rem' }}>
          Faça upload do PDF exportado do LeadTeams. A IA extrai e categoriza automaticamente todos os dados.
        </p>
        <div
          onClick={() => document.getElementById('file-input').click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]) }}
          style={{ border:`1.5px dashed ${dragging?'#CC0000':'#ddd'}`, borderRadius:10, padding:'2.5rem', textAlign:'center', background: dragging?'#fff5f5':'#fafafa', cursor:'pointer', transition:'all 0.15s' }}
        >
          <i className="ti ti-upload" style={{ fontSize:32, color:'#ccc', display:'block', marginBottom:10 }} />
          <p style={{ fontSize:13, color:'#888' }}>Clique ou arraste o PDF aqui</p>
          <span style={{ fontSize:11, color:'#bbb' }}>Relatório Financeiro da Equipe — LeadTeams</span>
        </div>
        <input type="file" id="file-input" accept=".pdf" style={{ display:'none' }}
          onChange={e => { processFile(e.target.files[0]); e.target.value='' }} />
      </div>

      {processing && (
        <div style={{ textAlign:'center', padding:'2.5rem', background:'#fafafa', borderRadius:10, marginBottom:'1rem' }}>
          <div style={{ width:24, height:24, border:'2px solid #CC0000', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }} />
          <p style={{ fontSize:14, color:'#888' }}>{processingMsg}</p>
        </div>
      )}

      {preview && (
        <div style={s.card}>
          <div style={s.slabel}>Prévia — {preview.mes}</div>
          <div style={s.kpiGrid}>
            <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Período</div><div style={{ fontSize:14, fontWeight:500 }}>{preview.mes}</div><div style={{ fontSize:10, color:'#bbb' }}>{preview.periodo}</div></div>
            <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Saldo inicial</div><div style={{ fontSize:15, fontWeight:500, color:'#854F0B' }}>{fmtBRL(preview.saldo_inicial)}</div></div>
            <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Receitas</div><div style={{ fontSize:15, fontWeight:500, color:'#0F6E56' }}>{fmtBRL(preview.receitas)}</div><div style={{ fontSize:10, color:'#bbb' }}>Membros: {fmtBRL(preview.rec_membros||0)}</div></div>
            <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Despesas</div><div style={{ fontSize:15, fontWeight:500, color:'#A32D2D' }}>{fmtBRL(preview.despesas)}</div><div style={{ fontSize:10, color:'#bbb' }}>Convidados: {fmtBRL(preview.rec_convidados||0)}</div></div>
            <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Resultado</div><div style={{ fontSize:15, fontWeight:500, color: preview.resultado>=0?'#0F6E56':'#A32D2D' }}>{preview.resultado>=0?'+':''}{fmtBRL(preview.resultado)}</div></div>
            <div style={s.kpi}><div style={{ fontSize:11, color:'#888', marginBottom:3 }}>Saldo final</div><div style={{ fontSize:15, fontWeight:500 }}>{fmtBRL(preview.saldo_final)}</div></div>
          </div>
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button onClick={() => setPreview(null)} style={{ padding:'7px 14px', fontSize:13, borderRadius:6, border:'1px solid #ddd', background:'#fff', cursor:'pointer' }}>Cancelar</button>
            <button onClick={confirmImport} disabled={saving} style={{ padding:'7px 14px', fontSize:13, borderRadius:6, border:'none', background:'#CC0000', color:'#fff', cursor:'pointer' }}>
              {saving ? 'Salvando...' : 'Salvar este mês'}
            </button>
          </div>
        </div>
      )}

      <div style={s.card}>
        <div style={s.slabel}>Meses já importados</div>
        {months.length === 0
          ? <p style={{ fontSize:13, color:'#888' }}>Nenhum mês importado ainda.</p>
          : months.map((m, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'9px 0', borderBottom:'1px solid #ebebea' }}>
              <div style={{ fontSize:13, fontWeight:500 }}>{m.mes}</div>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <span style={{ fontSize:13, fontWeight:500, color: m.data.resultado>=0?'#0F6E56':'#A32D2D' }}>
                  {m.data.resultado>=0?'+':''}{fmtBRL(m.data.resultado)}
                </span>
                <button onClick={async () => {
                  if (!window.confirm(`Remover ${m.mes}?`)) return
                  await supabase.from('meses').delete().eq('id', m.id)
                  onImported()
                }} style={{ padding:'4px 8px', fontSize:12, borderRadius:6, border:'1px solid #F7C1C1', background:'#fff', color:'#A32D2D', cursor:'pointer' }}>
                  <i className="ti ti-trash" />
                </button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
