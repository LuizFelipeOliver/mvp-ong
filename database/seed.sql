-- Projeto Integrador Extensionista II · Dados iniciais (seed)
-- Execute após database/schema.sql

SET NAMES utf8mb4;
USE mvp_ong;

-- Usuário de demonstração
-- E-mail: voluntario@ong.org
-- Senha:  ong123456
INSERT INTO usuario (nome, email, senha_hash, perfil, ativo) VALUES
  ('Voluntário Demonstração', 'voluntario@ong.org', '$2b$10$oRhvau3sIA4hCsWPO3GNluJYwKcMdJuwiGU2nroHaTB7Je9BplP02', 'admin', TRUE);

-- Categorias
INSERT INTO categoria (nome, descricao) VALUES
  ('Alimentos', 'Alimentos não perecíveis e cestas básicas'),
  ('Higiene', 'Itens de higiene pessoal e limpeza'),
  ('Roupas', 'Vestuário e agasalhos em bom estado');

-- Itens do catálogo (estoque já reflete as doações recebidas abaixo)
INSERT INTO item (id_categoria, nome, unidade_medida, valor_estimado, estoque_atual) VALUES
  (1, 'Arroz 5kg', 'pct', 28.00, 14),
  (1, 'Feijão 1kg', 'pct', 8.50, 22),
  (1, 'Leite Integral 1L', 'cx', 5.50, 18),
  (2, 'Sabonete', 'un', 3.00, 30),
  (2, 'Pasta de Dente', 'un', 6.00, 15),
  (3, 'Cobertor', 'un', 45.00, 8);

-- Campanhas
INSERT INTO campanha (titulo, descricao, meta_financeira, data_inicio, data_fim, ativa) VALUES
  ('Campanha Cesta Solidária', 'Arrecadação mensal de alimentos para famílias atendidas pela ONG.', 5000.00, '2026-10-01', '2026-12-31', TRUE),
  ('Aquece Inverno', 'Arrecadação de cobertores e agasalhos.', 2500.00, '2026-05-01', '2026-08-31', FALSE);

-- Doadores
INSERT INTO doador (nome, email, telefone) VALUES
  ('Ana Beatriz Souza', 'ana.souza@exemplo.com', '(11) 99111-2233'),
  ('Carlos Eduardo Lima', 'carlos.lima@exemplo.com', '(11) 98222-3344'),
  ('Mariana Rocha', 'mariana.rocha@exemplo.com', NULL);

-- Doações de exemplo
INSERT INTO doacao (id_doador, id_campanha, data_doacao, valor_financeiro, status_doacao, observacao) VALUES
  (1, 1, '2026-11-15', 100.00, 'recebida', 'Entrega presencial na sede'),
  (2, 1, '2026-11-22', 0.00, 'recebida', 'Doação de itens de higiene e alimentos');

-- Itens das doações
INSERT INTO doacao_item (id_doacao, id_item, quantidade) VALUES
  (1, 1, 4),
  (1, 2, 10),
  (2, 3, 6),
  (2, 4, 12);
