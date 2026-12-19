-- Titles and evidence quotes are now stored encrypted (enc:v1:... text), which is longer than the
-- original text. Rows saved before this migration stay readable as they are.
ALTER TABLE analyses ALTER COLUMN title TYPE TEXT;
