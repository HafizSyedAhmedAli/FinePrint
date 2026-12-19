-- Only results and their evidence sentences are stored, never the whole document.
CREATE TABLE analyses (
                        id                 UUID PRIMARY KEY,
                        user_id            UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
                        title              VARCHAR(200) NOT NULL,
                        source_type        VARCHAR(10)  NOT NULL,
                        text_hash          VARCHAR(64)  NOT NULL,
                        classifier_version VARCHAR(80)  NOT NULL,
                        ruleset_version    VARCHAR(40)  NOT NULL,
                        score              INT          NOT NULL CHECK (score BETWEEN 1 AND 10),
                        created_at         TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_analyses_user_created ON analyses (user_id, created_at DESC);

CREATE TABLE findings (
                        id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                        analysis_id      UUID             NOT NULL REFERENCES analyses (id) ON DELETE CASCADE,
                        category         VARCHAR(30)      NOT NULL,
                        severity         VARCHAR(10)      NOT NULL,
                        confidence       DOUBLE PRECISION NOT NULL,
                        clause_position  INT              NOT NULL,
                        evidence_start   INT              NOT NULL,
                        evidence_end     INT              NOT NULL,
                        evidence_text    TEXT             NOT NULL,
                        reasons          TEXT             NOT NULL,
                        safeguards       TEXT             NOT NULL,
                        counted_in_score BOOLEAN          NOT NULL
);

CREATE INDEX idx_findings_analysis ON findings (analysis_id);
