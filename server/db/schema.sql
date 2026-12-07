-- =====================================================================
-- VidaPlus — esquema PostgreSQL (@ADR-003)
-- Espelha o diagrama de classes de entidade:
--   Usuario {abstrata} -> Doador / Hemocentro  (tabela única "usuarios",
--   coluna "papel" = DOADOR | HEMOCENTRO — herança por tabela única)
--   Municipio, Campanha, RegistroDoacao, Notificacao, Agendamento, ArtigoFAQ
--   ResultadoTriagem NÃO tem tabela (é transiente — @RNF02 / @RN06)
--   parametros_regulatorios = tabela de parâmetros do @ADR-010
-- =====================================================================

DROP TABLE IF EXISTS agendamentos, notificacoes, registros_doacao, campanhas,
  artigos_faq, usuarios, municipios, parametros_regulatorios CASCADE;

CREATE TABLE municipios (
  id   VARCHAR(10)  PRIMARY KEY,
  nome VARCHAR(80)  NOT NULL,
  uf   CHAR(2)      NOT NULL
);

CREATE TABLE usuarios (
  id                     VARCHAR(40)  PRIMARY KEY,
  papel                  VARCHAR(12)  NOT NULL CHECK (papel IN ('DOADOR', 'HEMOCENTRO')),
  nome                   VARCHAR(120) NOT NULL,
  email                  VARCHAR(120) NOT NULL UNIQUE,
  senha_hash             VARCHAR(100) NOT NULL,            -- bcrypt (@RNF02)
  municipio_id           VARCHAR(10)  NOT NULL REFERENCES municipios(id),
  -- atributos de Doador
  sexo                   VARCHAR(10)  CHECK (sexo IN ('MASCULINO', 'FEMININO')),
  tipo_sanguineo         VARCHAR(3)   CHECK (tipo_sanguineo IN ('O-','O+','A-','A+','B-','B+','AB-','AB+')),
  -- atributos de Hemocentro
  cnpj                   VARCHAR(20),
  endereco               VARCHAR(200),
  latitude               NUMERIC(9, 6),
  longitude              NUMERIC(9, 6),
  horario_funcionamento  VARCHAR(120),
  CONSTRAINT doador_completo CHECK (papel <> 'DOADOR' OR (sexo IS NOT NULL AND tipo_sanguineo IS NOT NULL)),
  CONSTRAINT hemocentro_completo CHECK (papel <> 'HEMOCENTRO' OR (cnpj IS NOT NULL AND latitude IS NOT NULL AND longitude IS NOT NULL))
);

CREATE TABLE campanhas (
  id                 VARCHAR(40)  PRIMARY KEY,
  titulo             VARCHAR(150) NOT NULL,
  paciente           VARCHAR(150),
  hospital           VARCHAR(150) NOT NULL,
  municipio_id       VARCHAR(10)  NOT NULL REFERENCES municipios(id),
  tipo_sanguineo     VARCHAR(3)   NOT NULL,
  quantidade_bolsas  INTEGER      NOT NULL CHECK (quantidade_bolsas > 0),
  urgencia           VARCHAR(10)  NOT NULL CHECK (urgencia IN ('CRITICA', 'ALTA', 'NORMAL')),
  descricao          TEXT         NOT NULL,
  data_limite        DATE         NOT NULL,
  autor_id           VARCHAR(40)  NOT NULL REFERENCES usuarios(id),
  origem             VARCHAR(15)  NOT NULL CHECK (origem IN ('COMUNITARIA', 'INSTITUCIONAL')),
  status             VARCHAR(10)  NOT NULL DEFAULT 'ATIVA' CHECK (status IN ('ATIVA', 'ENCERRADA', 'EXPIRADA')),
  criada_em          TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE registros_doacao (
  id            VARCHAR(40) PRIMARY KEY,
  doador_id     VARCHAR(40) NOT NULL REFERENCES usuarios(id),
  data          DATE        NOT NULL,
  hemocentro_id VARCHAR(40) REFERENCES usuarios(id)
);

CREATE TABLE notificacoes (
  id              VARCHAR(40)  PRIMARY KEY,
  destinatario_id VARCHAR(40)  NOT NULL REFERENCES usuarios(id),
  campanha_id     VARCHAR(40)  NOT NULL REFERENCES campanhas(id),
  mensagem        VARCHAR(300) NOT NULL,
  status          VARCHAR(10)  NOT NULL DEFAULT 'NAO_LIDA' CHECK (status IN ('NAO_LIDA', 'LIDA')),
  criada_em       TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE agendamentos (
  id            VARCHAR(40) PRIMARY KEY,
  doador_id     VARCHAR(40) NOT NULL REFERENCES usuarios(id),
  hemocentro_id VARCHAR(40) NOT NULL REFERENCES usuarios(id),
  data          DATE        NOT NULL,
  horario       VARCHAR(5)  NOT NULL,
  status        VARCHAR(10) NOT NULL DEFAULT 'AGENDADO' CHECK (status IN ('AGENDADO', 'REALIZADO', 'CANCELADO'))
);

CREATE TABLE artigos_faq (
  id        VARCHAR(10)  PRIMARY KEY,
  categoria VARCHAR(40)  NOT NULL,
  pergunta  VARCHAR(200) NOT NULL,
  resposta  TEXT         NOT NULL
);

-- @ADR-010: os prazos das regras de triagem e de intervalo vêm desta tabela
CREATE TABLE parametros_regulatorios (
  chave  VARCHAR(40) PRIMARY KEY,
  valor  VARCHAR(80) NOT NULL,
  versao VARCHAR(60) NOT NULL
);

-- índices usados pelos filtros do feed e pelas notificações (@RNF04)
CREATE INDEX idx_campanhas_status_cidade ON campanhas (status, municipio_id);
CREATE INDEX idx_usuarios_papel_cidade_tipo ON usuarios (papel, municipio_id, tipo_sanguineo);
CREATE INDEX idx_notificacoes_destinatario ON notificacoes (destinatario_id, status);
CREATE INDEX idx_doacoes_doador ON registros_doacao (doador_id, data DESC);
CREATE INDEX idx_agendamentos_hemocentro ON agendamentos (hemocentro_id, data);
