-- Create metrics_db
CREATE DATABASE metrics_db;
\c metrics_db;

CREATE TABLE events (
  id            BIGSERIAL    PRIMARY KEY,
  visitor_id    VARCHAR(36)  NOT NULL,
  experiment_id VARCHAR(100) NOT NULL,
  variant       VARCHAR(50)  NOT NULL,
  event_type    VARCHAR(100) NOT NULL,
  event_data    JSONB        NOT NULL DEFAULT '{}',
  page_url      VARCHAR(500),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_experiment_id ON events(experiment_id);
CREATE INDEX idx_events_variant       ON events(variant);
CREATE INDEX idx_events_event_type    ON events(event_type);
CREATE INDEX idx_events_created_at    ON events(created_at);
CREATE INDEX idx_events_experiment_variant_type ON events(experiment_id, variant, event_type);

-- Create ab_test_db
\c postgres;
CREATE DATABASE ab_test_db;
\c ab_test_db;

CREATE TABLE experiments (
  id          VARCHAR(100) PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  description TEXT,
  is_active   BOOLEAN      NOT NULL DEFAULT true,
  variants    JSONB        NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE feature_toggles (
  key         VARCHAR(100) PRIMARY KEY,
  value       JSONB        NOT NULL,
  description TEXT,
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

INSERT INTO experiments (id, name, description, variants) VALUES
  ('hero_test', 'Hero Section A/B Test',
   'Tests control (blue CTA) vs treatment (orange CTA + urgency)',
   '[{"id":"control","weight":50},{"id":"treatment","weight":50}]');

INSERT INTO feature_toggles (key, value, description) VALUES
  ('show_social_proof',       'true',       'Show testimonials section below hero'),
  ('cta_button_variant',      '"primary"',  'CTA style: "primary" or "urgency"'),
  ('enable_exit_intent_modal','false',       'Show exit-intent popup on mouse leave');
