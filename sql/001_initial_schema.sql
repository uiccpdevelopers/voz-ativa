BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS occurrence_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL CHECK (char_length(trim(student_name)) >= 2),
  student_grade TEXT NOT NULL CHECK (char_length(trim(student_grade)) >= 1),
  student_age INTEGER CHECK (student_age IS NULL OR (student_age >= 4 AND student_age <= 25)),
  class_group TEXT,
  category TEXT NOT NULL DEFAULT 'geral',
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 3),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  location TEXT,
  occurred_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'novo' CHECK (status IN ('novo', 'em_analise', 'resolvido', 'arquivado')),
  priority TEXT NOT NULL DEFAULT 'media' CHECK (priority IN ('baixa', 'media', 'alta', 'urgente')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS report_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES occurrence_reports(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS occurrence_reports_set_updated_at ON occurrence_reports;
CREATE TRIGGER occurrence_reports_set_updated_at
BEFORE UPDATE ON occurrence_reports
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_occurrence_reports_created_at ON occurrence_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_occurrence_reports_status ON occurrence_reports(status);
CREATE INDEX IF NOT EXISTS idx_occurrence_reports_grade ON occurrence_reports(student_grade);
CREATE INDEX IF NOT EXISTS idx_occurrence_reports_class_group ON occurrence_reports(class_group);
CREATE INDEX IF NOT EXISTS idx_occurrence_reports_category ON occurrence_reports(category);
CREATE INDEX IF NOT EXISTS idx_occurrence_reports_metadata ON occurrence_reports USING GIN(metadata);

COMMIT;
