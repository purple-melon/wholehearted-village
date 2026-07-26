// Runs before any test file is loaded. Setting this here — rather than in
// each test file — guarantees db/client.ts opens an in-memory database
// the first time anything imports it, so tests never touch dev data.
process.env.DATABASE_PATH = ":memory:";
