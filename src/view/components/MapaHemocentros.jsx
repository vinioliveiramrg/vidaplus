// =====================================================================
// VIEW | Componente — mapa interativo (Leaflet + OpenStreetMap, @RES02)
// @UC06 passo 3 — marcadores com endereço, distância e horário
// @ADR-008 Carregado sob demanda (lazy) e com timeout de 3 s
// =====================================================================
import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function MapaHemocentros({ itens, posicao }) {
  const divRef = useRef(null)
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    if (!divRef.current) return
    const mapa = L.map(divRef.current)
    // enquadra todos os hemocentros da lista; com GPS, centraliza no usuário
    const pontos = itens.map(({ hemocentro: h }) => [h.latitude, h.longitude])
    if (posicao) mapa.setView([posicao.lat, posicao.lng], 11)
    else if (pontos.length === 1) mapa.setView(pontos[0], 13)
    else mapa.fitBounds(pontos, { padding: [30, 30] })

    let carregou = false
    const camada = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapa)
    camada.on('tileload', () => (carregou = true))
    // A2: se as imagens do mapa não carregarem em 3 s, avisa (a lista segue normal)
    // @SD06 msg 15: MapaHemocentros --> Visitante: avisarMapaIndisponivel()  (a lista continua)
    const timer = setTimeout(() => !carregou && setFalhou(true), 3000)

    // @SD06 msg 14: MapaHemocentros --> Visitante: exibirMarcadores()
    itens.forEach(({ hemocentro: h, distancia }) => {
      L.circleMarker([h.latitude, h.longitude], { radius: 9, color: '#d32f2f', fillColor: '#d32f2f', fillOpacity: 0.85 })
        .addTo(mapa)
        .bindPopup(`<strong>${h.nome}</strong><br>${h.endereco}<br>${h.horarioFuncionamento}` +
          (distancia != null ? `<br>${distancia.toFixed(1)} km` : ''))
    })
    if (posicao) {
      L.circleMarker([posicao.lat, posicao.lng], { radius: 7, color: '#1565c0', fillColor: '#1565c0', fillOpacity: 1 })
        .addTo(mapa).bindPopup('Você está aqui')
    }

    return () => {
      clearTimeout(timer)
      mapa.remove()
    }
  }, [itens, posicao])

  return (
    <>
      {falhou && <div className="alerta alerta-info">Mapa lento ou indisponível — veja a lista abaixo.</div>}
      <div ref={divRef} className="mapa" />
    </>
  )
}
