// =====================================================================
// VIEW | Hook para carregar dados assíncronos de um Controller.
//   const { dados, carregando, recarregar } = useCarregar(() => X.listar(), [dep])
// Recarrega sozinho quando alguma dependência muda.
// =====================================================================
import { useEffect, useState } from 'react'

export function useCarregar(funcao, deps = []) {
  const [versao, setVersao] = useState(0)
  const chave = JSON.stringify([...deps, versao])
  const [estado, setEstado] = useState({ dados: null, chave: null })

  useEffect(() => {
    let ativo = true
    funcao().then((dados) => ativo && setEstado({ dados, chave }))
    return () => {
      ativo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  return { dados: estado.dados, carregando: estado.chave !== chave, recarregar: () => setVersao((v) => v + 1) }
}
