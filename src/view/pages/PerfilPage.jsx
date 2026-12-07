// =====================================================================
// VIEW | Tela de Perfil   (@VCP Fronteira: TelaPerfil)
// @UC01 passo 4 — editar dados cadastrais (Doador ou Hemocentro)
// =====================================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthController } from '../../controller/AuthController.js'
import { CompatibilidadeController } from '../../controller/CompatibilidadeController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { useCarregar } from '../useCarregar.js'

export default function PerfilPage() {
  const { usuario, entrar, sair } = useSessao()
  const [form, setForm] = useState(usuario)
  const [erros, setErros] = useState([])
  const [ok, setOk] = useState('')
  const municipios = useCarregar(() => AuthController.listarMunicipios()).dados ?? []
  const hemocentro = usuario.papel === 'HEMOCENTRO'
  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  // @SD01 msg 24: Doador -> TelaPerfil: editar(dados) e salvar()
  async function salvar(e) {
    e.preventDefault()
    setOk('')
    // @SD01 msg 25: TelaPerfil -> AuthController: atualizarPerfil(usuarioId, dados)
    const r = await AuthController.atualizarPerfil(usuario.id, form)
    if (!r.ok) return setErros(r.erros)
    setErros([])
    entrar(r.usuario) // A1 do UC03: compatibilidade recalcula sozinha
    // @SD01 msg 29: TelaPerfil --> Doador: exibirSucesso()
    setOk('Perfil atualizado!')
  }


  return (
    <div className="pagina pagina-estreita">
      <div className="titulo-pagina"><h1>Meu perfil</h1></div>
      <div className="grade-perfil">
      <form className="card" onSubmit={salvar}>
        <div className="entre">
          <h2>Dados da conta</h2>
          <span className={`selo ${hemocentro ? 'selo-institucional' : 'selo-comunitaria'}`}>
            {hemocentro ? 'Gestor / Hemocentro' : 'Doador'}
          </span>
        </div>
        <p className="meta">{usuario.email}</p>

        <label>Nome</label>
        <input value={form.nome} onChange={alterar('nome')} />
        <label>Cidade</label>
        <select value={form.municipioId} onChange={alterar('municipioId')}>
          {municipios.map((m) => <option key={m.id} value={m.id}>{m.rotulo}</option>)}
        </select>

        {!hemocentro ? (
          <div className="grade-2">
            <div>
              <label>Sexo biológico</label>
              <select value={form.sexo} onChange={alterar('sexo')}>
                <option value="MASCULINO">Masculino</option>
                <option value="FEMININO">Feminino</option>
              </select>
            </div>
            <div>
              <label>Tipo sanguíneo</label>
              <select value={form.tipoSanguineo} onChange={alterar('tipoSanguineo')}>
                {CompatibilidadeController.tipos.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
        ) : (
          <>
            <label>Endereço</label>
            <input value={form.endereco} onChange={alterar('endereco')} />
            <div className="grade-2">
              <div><label>Latitude</label><input value={form.latitude} onChange={alterar('latitude')} /></div>
              <div><label>Longitude</label><input value={form.longitude} onChange={alterar('longitude')} /></div>
            </div>
            <label>Horário de funcionamento</label>
            <input value={form.horarioFuncionamento} onChange={alterar('horarioFuncionamento')} />
          </>
        )}

        <Alerta mensagens={erros} />
        <Alerta tipo="ok" mensagens={ok} />
        <button className="botao botao-largo">Salvar alterações</button>
      </form>

      <div className="card">
        <div className="linha">
          <Link className="botao botao-secundario botao-pequeno" to="/compatibilidade">Minha compatibilidade</Link>
          <Link className="botao botao-secundario botao-pequeno" to="/faq">Central de Educação</Link>
        </div>
        <button className="botao botao-largo" onClick={sair}>Sair</button>
      </div>
      </div>
    </div>
  )
}
