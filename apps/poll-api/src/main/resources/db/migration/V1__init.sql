CREATE TABLE poll (
    id         BIGSERIAL PRIMARY KEY,
    question   VARCHAR(200) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE poll_option (
    id      BIGSERIAL PRIMARY KEY,
    poll_id BIGINT       NOT NULL REFERENCES poll (id) ON DELETE CASCADE,
    text    VARCHAR(100) NOT NULL,
    votes   INTEGER      NOT NULL DEFAULT 0
);

CREATE INDEX idx_poll_option_poll_id ON poll_option (poll_id);
