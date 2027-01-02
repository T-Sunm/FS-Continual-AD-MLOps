BEGIN;
CREATE TABLE attempts (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
PRAGMA user_version = 1;
COMMIT;
