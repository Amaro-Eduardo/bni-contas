import { useState, useRef } from 'react'
import { supabase } from '../supabase'

export default function Config({ userId, logoUrl, onLogoUpdate }) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(logoUrl || '')
  const inputRef = useRef()

  async function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { alert('Selecione uma imagem (JPG, PNG, etc).'); return }

    setUploading(true)
    try {
      // Converte para base64 e salva no Supabase como configuração do grupo
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = reader.result // data:image/...;base64,...
        setPreview(base64)

        // Salva na tabela de configurações
        const { error } = await supabase
          .from('configs')
          .upsert({ user_id: userId, logo_url: base64 }, { onConflict: 'user_id' })

        if (error) {
          alert('Erro ao salvar logo: ' + error.message)
        } else {
          onLogoUpdate(base64)
        }
        setUploading(false)
      }
      reader.readAsDataURL(file)
    } catch (err) {
      alert('Erro: ' + err.message)
      setUploading(false)
    }
    e.target.value = ''
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <div style={{ background: '#fff', border: '1px solid #e8e8e8', borderRadius: 10, padding: '1.25rem' }}>
        <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: '#aaa', marginBottom: 16 }}>
          Logo do grupo
        </div>

        {preview ? (
          <div style={{ marginBottom: 16 }}>
            <div style={{ background: '#CC0000', borderRadius: 8, padding: '12px 16px', display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ background: '#fff', borderRadius: 5, padding: '4px 8px' }}>
                <img src={preview} alt="Logo" style={{ height: 24, width: 'auto', display: 'block' }} />
              </div>
              <span style={{ fontSize: 13, color: '#fff' }}>Prévia no header</span>
            </div>
          </div>
        ) : (
          <div style={{ background: '#F5F5F3', borderRadius: 8, padding: '1rem', marginBottom: 16, fontSize: 13, color: '#aaa', textAlign: 'center' }}>
            Nenhuma logo configurada
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />

        <button
          onClick={() => inputRef.current.click()}
          disabled={uploading}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', fontSize: 13, fontWeight: 500,
            borderRadius: 6, border: '1px solid #ddd',
            background: uploading ? '#f5f5f3' : '#fff',
            color: uploading ? '#aaa' : '#333', cursor: uploading ? 'not-allowed' : 'pointer'
          }}
        >
          <i className="ti ti-upload" />
          {uploading ? 'Salvando...' : preview ? 'Trocar logo' : 'Escolher imagem'}
        </button>

        <p style={{ fontSize: 11, color: '#bbb', marginTop: 10 }}>
          JPG, PNG ou SVG. Recomendado: fundo transparente ou branco.
        </p>
      </div>
    </div>
  )
}
