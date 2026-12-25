
CREATE TABLE app.outbox_events (
    event_id UUID PRIMARY KEY,

    event_type VARCHAR(100) NOT NULL,

    aggregate_type VARCHAR(100) NOT NULL,

    aggregate_id TEXT NOT NULL,

    payload JSONB NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending',

    attempts INTEGER NOT NULL DEFAULT 0,

    available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    locked_at TIMESTAMPTZ,

    locked_by VARCHAR(100),

    published_at TIMESTAMPTZ,

    last_error TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT outbox_status_valid
        CHECK (status IN ('pending', 'processing', 'published')),

    CONSTRAINT outbox_attempts_non_negative
        CHECK (attempts >= 0)
);

CREATE INDEX idx_outbox_pending_events
ON app.outbox_events (available_at, created_at)
WHERE status = 'pending';
