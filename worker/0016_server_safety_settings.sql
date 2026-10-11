ALTER TABLE servers ADD COLUMN verification_level TEXT DEFAULT 'none';
ALTER TABLE servers ADD COLUMN content_filter TEXT DEFAULT 'disabled';
