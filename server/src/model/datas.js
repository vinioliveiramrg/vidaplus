// =====================================================================
// MODEL | Utilitário de datas no fuso LOCAL (evita erro de UTC à noite)
// =====================================================================

export function dataISO(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
