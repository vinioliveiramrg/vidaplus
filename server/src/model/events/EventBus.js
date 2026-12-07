// =====================================================================
// MODEL | Eventos
// @ADR-009 Padrão Observer / Event Emitter — barramento interno.
//          CampanhaController PUBLICA 'CampanhaCriadaEvent';
//          NotificacaoController ASSINA (ouvinte desacoplado).
// @UC05 passo 5  ->  @UC08 passo 1
// =====================================================================

const ouvintes = {}

export const EventBus = {
  assinar(evento, callback) {
    ;(ouvintes[evento] ??= []).push(callback)
    return () => {
      ouvintes[evento] = ouvintes[evento].filter((cb) => cb !== callback)
    }
  },

  // devolve uma Promise que termina quando todos os ouvintes terminarem
  publicar(evento, dados) {
    return Promise.all((ouvintes[evento] ?? []).map((cb) => cb(dados)))
  },
}

export const Eventos = Object.freeze({
  CAMPANHA_CRIADA: 'CampanhaCriadaEvent',
  NOTIFICACOES_ALTERADAS: 'NotificacoesAlteradas',
})
