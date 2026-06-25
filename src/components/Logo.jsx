export default function Logo({ url, height = 28 }) {
  if (!url) {
    return (
      <span style={{
        fontSize: 17, fontWeight: 900, color: '#CC0000',
        letterSpacing: -1, fontFamily: 'Arial Black, Arial, sans-serif'
      }}>
        BNI
      </span>
    )
  }
  return (
    <img src={url} alt="Logo" style={{ height, width: 'auto', display: 'block' }} />
  )
}
