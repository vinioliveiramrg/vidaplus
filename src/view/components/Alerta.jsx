// =====================================================================
// VIEW | Componente — mostra lista de erros ou mensagem de sucesso
// (usado nos fluxos alternativos de validação dos casos de uso)
// =====================================================================

export function Alerta({ tipo = 'erro', mensagens }) {
  const lista = Array.isArray(mensagens) ? mensagens : mensagens ? [mensagens] : []
  if (!lista.length) return null
  return (
    <div className={`alerta alerta-${tipo}`} role="alert">
      {lista.length === 1 ? lista[0] : <ul>{lista.map((m) => <li key={m}>{m}</li>)}</ul>}
    </div>
  )
}
