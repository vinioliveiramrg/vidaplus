// =====================================================================
// VIEW | Tela de Cadastro   (@VCP Fronteira: TelaCadastro)
// @UC01 passo 1 — escolhe perfil Doador ou Hemocentro — @SD01 (cadastro)
// =====================================================================
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthController } from '../../controller/AuthController.js'
import { CompatibilidadeController } from '../../controller/CompatibilidadeController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { Icone } from '../components/Icone.jsx'
import { useCarregar } from '../useCarregar.js'

const vazio = {
  papel: 'DOADOR', nome: '', email: '', senha: '', confirmarSenha: '', municipioId: '',
  sexo: '', tipoSanguineo: '',
  cnpj: '', endereco: '', latitude: '', longitude: '', horarioFuncionamento: '',
}

const Obr = () => <span className="obrigatorio">*</span>

export default function CadastroPage() {
  const [form, setForm] = useState(vazio)
  const [erros, setErros] = useState([])
  const { entrar } = useSessao()
  const navegar = useNavigate()
  const municipios = useCarregar(() => AuthController.listarMunicipios()).dados ?? []
  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  // @SD01 msg 1: Visitante -> TelaCadastro: escolherTipoConta(DOADOR | HEMOCENTRO)
  const hemocentro = form.papel === 'HEMOCENTRO'

  // @SD01 msg 2: Visitante -> TelaCadastro: preencher(dados) e enviar()
  async function enviar(e) {
    e.preventDefault()
    // @SD01 msg 3: TelaCadastro -> AuthController: cadastrar(dados)
    const r = await AuthController.cadastrar(form)
    // @SD01 msg 8: TelaCadastro --> Visitante: exibirErros(erros)
    if (!r.ok) return setErros(r.erros) // A1 / A2
    // @SD01 msg 13: TelaCadastro --> Visitante: abrirInicio() ou abrirPainelGestor()
    entrar(r.usuario)
    navegar(hemocentro ? '/gestor' : '/')
  }

  return (
    <div className="fundo-suave">
      <div className="pagina pagina-form" style={{ maxWidth: 560 }}>
        <form className="card cartao-form" onSubmit={enviar}>
          <div className="cabecalho-form">
            <div className="icone-circulo"><Icone nome={hemocentro ? 'painel' : 'coracao'} /></div>
            <h1>{hemocentro ? 'Criar conta de hemocentro' : 'Criar conta de doador'}</h1>
            <p className="meta">Junte-se à nossa rede de solidariedade</p>
          </div>

          <label>Tipo de conta</label>
          <div className="alternador">
            <button type="button" className={!hemocentro ? 'ativo' : ''} onClick={() => setForm({ ...form, papel: 'DOADOR' })}>
              <Icone nome="perfil" /> Doador
            </button>
            <button type="button" className={hemocentro ? 'ativo' : ''} onClick={() => setForm({ ...form, papel: 'HEMOCENTRO' })}>
              <Icone nome="painel" /> Hemocentro
            </button>
          </div>

          <label>{hemocentro ? 'Nome institucional' : 'Nome completo'} <Obr /></label>
          <input value={form.nome} onChange={alterar('nome')} placeholder={hemocentro ? 'Nome do hemocentro' : 'Seu nome'} />
          <label>E-mail <Obr /></label>
          <input type="email" value={form.email} onChange={alterar('email')} placeholder="seu@email.com" />
          <div className="grade-2">
            <div>
              <label>Senha <Obr /></label>
              <input type="password" value={form.senha} onChange={alterar('senha')} placeholder="mín. 6 caracteres" />
            </div>
            <div>
              <label>Confirmar senha <Obr /></label>
              <input type="password" value={form.confirmarSenha} onChange={alterar('confirmarSenha')} />
            </div>
          </div>

          {!hemocentro && (
            <div className="grade-2">
              <div>
                <label>Tipo sanguíneo <Obr /></label>
                <select value={form.tipoSanguineo} onChange={alterar('tipoSanguineo')}>
                  <option value="">Selecione...</option>
                  {CompatibilidadeController.tipos.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label>Sexo biológico <Obr /></label>
                <select value={form.sexo} onChange={alterar('sexo')}>
                  <option value="">Selecione...</option>
                  <option value="MASCULINO">Masculino</option>
                  <option value="FEMININO">Feminino</option>
                </select>
              </div>
            </div>
          )}

          <label>Cidade <Obr /></label>
          <select value={form.municipioId} onChange={alterar('municipioId')}>
            <option value="">Selecione...</option>
            {municipios.map((m) => <option key={m.id} value={m.id}>{m.rotulo}</option>)}
          </select>

          {hemocentro && (
            <>
              <label>CNPJ <Obr /></label>
              <input value={form.cnpj} onChange={alterar('cnpj')} placeholder="00.000.000/0000-00" />
              <label>Endereço <Obr /></label>
              <input value={form.endereco} onChange={alterar('endereco')} />
              <div className="grade-2">
                <div><label>Latitude <Obr /></label><input value={form.latitude} onChange={alterar('latitude')} placeholder="-3.0956" /></div>
                <div><label>Longitude <Obr /></label><input value={form.longitude} onChange={alterar('longitude')} placeholder="-60.0243" /></div>
              </div>
              <label>Horário de funcionamento <Obr /></label>
              <input value={form.horarioFuncionamento} onChange={alterar('horarioFuncionamento')} placeholder="Seg a Sex, 07h às 18h" />
            </>
          )}

          <Alerta mensagens={erros} />
          <button className="botao botao-largo">Criar conta</button>
          <p className="meta" style={{ textAlign: 'center', marginTop: 14 }}>
            Já tem conta? <Link to="/login"><strong>Entrar</strong></Link>
          </p>
        </form>
      </div>
    </div>
  )
}
