// =====================================================================
// VIEW | Tela Nova Campanha   (@VCP Fronteira: TelaNovaCampanha)
// @UC05 Publicar Campanha de Doação (UGC e Institucional) — @SD05
// =====================================================================
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CampanhaController } from '../../controller/CampanhaController.js'
import { AuthController } from '../../controller/AuthController.js'
import { CompatibilidadeController } from '../../controller/CompatibilidadeController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { useCarregar } from '../useCarregar.js'

export default function NovaCampanhaPage() {
  const { usuario } = useSessao()
  const gestor = usuario.papel === 'HEMOCENTRO'
  // @SD05 msg 1: Doador -> TelaNovaCampanha: preencher(titulo, paciente, destino, cidade, tipoSanguineo, bolsas, urgencia, dataLimite, descricao)
  const [form, setForm] = useState({
    titulo: '', paciente: gestor ? 'Campanha institucional de estoque' : '',
    hospital: gestor ? usuario.nome : '', municipioId: usuario.municipioId,
    tipoSanguineo: '', quantidadeBolsas: 1, urgencia: 'ALTA', dataLimite: '', descricao: '',
  })
  const [erros, setErros] = useState([])
  const navegar = useNavigate()
  const municipios = useCarregar(() => AuthController.listarMunicipios()).dados ?? []
  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  // @SD05 msg 2: Doador -> TelaNovaCampanha: publicar()
  async function publicar(e) {
    e.preventDefault()
    // @SD05 msg 3: TelaNovaCampanha -> CampanhaController: publicar(dados, usuario)
    const r = await CampanhaController.publicar(form, usuario)
    // @SD05 msg 7: TelaNovaCampanha --> Doador: exibirErros()
    if (!r.ok) return setErros(r.erros) // A1
    // @SD05 msg 12: TelaNovaCampanha --> Doador: abrirDetalhe(campanha)  (aparece na hora no feed com o selo)
    navegar(`/campanha/${r.campanha.id}`)
  }

  return (
    <div className="pagina pagina-estreita" style={{ maxWidth: 700 }}>
    <form className="card cartao-form" onSubmit={publicar}>
      <h1>{gestor ? 'Nova campanha institucional' : 'Pedir doação'}</h1>
      <p className="meta">Ela aparece na hora no feed com o selo {gestor ? '"Institucional"' : '"Comunitária"'}.</p>

      <label>Título</label>
      <input value={form.titulo} onChange={alterar('titulo')} placeholder="Ex.: Sangue A- para o Sr. José" />
      <label>Nome do paciente</label>
      <input value={form.paciente} onChange={alterar('paciente')} />
      <label>Hospital / hemocentro de destino</label>
      <input value={form.hospital} onChange={alterar('hospital')} />
      <div className="grade-2">
        <div>
          <label>Cidade</label>
          <select value={form.municipioId} onChange={alterar('municipioId')}>
            {municipios.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </div>
        <div>
          <label>Tipo sanguíneo</label>
          <select value={form.tipoSanguineo} onChange={alterar('tipoSanguineo')}>
            <option value="">Selecione</option>
            {CompatibilidadeController.tipos.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label>Bolsas</label>
          <input type="number" value={form.quantidadeBolsas} onChange={alterar('quantidadeBolsas')} />
        </div>
        <div>
          <label>Urgência</label>
          <select value={form.urgencia} onChange={alterar('urgencia')}>
            <option value="CRITICA">Crítica</option>
            <option value="ALTA">Alta</option>
            <option value="NORMAL">Normal</option>
          </select>
        </div>
      </div>
      <label>Data limite</label>
      <input type="date" value={form.dataLimite} onChange={alterar('dataLimite')} />
      <label>Descrição</label>
      <textarea rows={3} value={form.descricao} onChange={alterar('descricao')} />

      <Alerta mensagens={erros} />
      <button className="botao botao-largo">Publicar campanha</button>
    </form>
    </div>
  )
}
