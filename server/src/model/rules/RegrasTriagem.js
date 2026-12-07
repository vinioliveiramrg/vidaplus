// =====================================================================
// MODEL | Regras
// @ADR-010 Padrão Strategy — interface RegraTriagemStrategy
//          Cada objeto abaixo é uma estratégia com o método avaliar().
// @RN01 Critérios básicos  @RN02 Prazos de inaptidão temporária
// @UC02 Realizar Triagem Virtual
// =====================================================================
import { ParametrosRegulatorios as P } from './ParametrosRegulatorios.js'

// Cada estratégia devolve null (ok) ou { motivo, prazo }
// @SD02 msg 5: RegraTriagemStrategy -> ParametrosRegulatorios: lerPrazo()
export const RegrasTriagem = [
  {
    nome: 'Idade',
    avaliar: (r) =>
      r.idade < P.idadeMinima || r.idade > P.idadeMaxima
        ? { motivo: `Idade fora da faixa de ${P.idadeMinima} a ${P.idadeMaxima} anos.`, prazo: 'Consulte o hemocentro (doadores habituais ≥ 70 anos precisam de avaliação médica).' }
        : null,
  },
  {
    nome: 'Peso',
    avaliar: (r) =>
      r.peso < P.pesoMinimoKg
        ? { motivo: `Peso abaixo de ${P.pesoMinimoKg} kg.`, prazo: 'Não é possível doar com este peso.' }
        : null,
  },
  {
    nome: 'Descanso',
    avaliar: (r) =>
      r.dormiuBem === 'nao'
        ? { motivo: `Menos de ${P.horasMinimasSono} horas de sono.`, prazo: 'Durma bem e tente no dia seguinte.' }
        : null,
  },
  {
    nome: 'Alimentação',
    avaliar: (r) =>
      r.alimentado === 'nao'
        ? { motivo: 'Em jejum.', prazo: 'Faça uma refeição leve antes de doar.' }
        : null,
  },
  {
    nome: 'Sintomas',
    avaliar: (r) =>
      r.sintomas === 'sim'
        ? { motivo: 'Sintomas de gripe, resfriado ou febre.', prazo: 'Aguarde 7 dias após o fim dos sintomas.' }
        : null,
  },
  {
    nome: 'Tatuagem/Piercing',
    avaliar: (r) => {
      if (r.tatuagem === 'seguro') return { motivo: 'Tatuagem/piercing recente em local regularizado.', prazo: `Aguarde ${P.diasTatuagemComSeguranca} dias.` }
      if (r.tatuagem === 'semComprovacao') return { motivo: 'Tatuagem/piercing sem comprovação sanitária.', prazo: `Aguarde ${P.mesesTatuagemSemComprovacao} meses.` }
      return null
    },
  },
  {
    nome: 'Endoscopia',
    avaliar: (r) =>
      r.endoscopia === 'sim'
        ? { motivo: 'Endoscopia/colonoscopia ou transfusão recente.', prazo: `Aguarde ${P.mesesEndoscopia} meses.` }
        : null,
  },
  {
    nome: 'Álcool',
    avaliar: (r) =>
      r.alcool === 'sim'
        ? { motivo: 'Ingestão de bebida alcoólica.', prazo: `Aguarde ${P.horasAlcool} horas.` }
        : null,
  },
  {
    nome: 'Gestação/Lactação',
    avaliar: (r) => {
      if (r.gestacao === 'gestante') return { motivo: 'Gestação.', prazo: `Durante a gravidez e ${P.semanasPosParto} semanas após o parto.` }
      if (r.gestacao === 'lactante') return { motivo: 'Lactação.', prazo: `Aguarde ${P.mesesLactacao} meses após o parto.` }
      return null
    },
  },
]
