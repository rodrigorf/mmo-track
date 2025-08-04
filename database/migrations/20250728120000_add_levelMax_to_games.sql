-- Adiciona a coluna levelMax na tabela games
ALTER TABLE games
ADD COLUMN levelMax integer CHECK (levelMax >= 0 AND levelMax <= 1000000);

