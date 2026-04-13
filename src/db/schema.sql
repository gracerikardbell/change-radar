CREATE TABLE IF NOT EXISTS initiatives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    business_unit TEXT NOT NULL,
    impacted_teams TEXT NOT NULL,
    people_affected INTEGER NOT NULL CHECK (people_affected > 0),
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    stage TEXT NOT NULL CHECK (stage IN ('planning', 'in-flight', 'embedding')),
    raw_input TEXT NOT NULL,
    normalisation_status TEXT NOT NULL DEFAULT 'submitted' CHECK (normalisation_status IN ('submitted', 'normalising', 'normalised', 'failed')),
    normalised TEXT,
    normalisation_error TEXT,
    sim_start_date TEXT,
    sim_end_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS analysis_cache (
    portfolio_hash TEXT PRIMARY KEY,
    conflicts TEXT NOT NULL,
    recommendations TEXT NOT NULL,
    generated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_initiatives_stage ON initiatives(stage);
CREATE INDEX IF NOT EXISTS idx_initiatives_dates ON initiatives(start_date, end_date);
