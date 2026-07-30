// Must be the first import: it populates process.env from .env before any
// other module (e.g. blockchain.service.ts) reads env vars at load time.
import "dotenv/config";
import express from "express";
import cors from "cors";
import { runMigrations } from "./db/client.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.routes.js";
import { profilesRouter } from "./routes/profiles.routes.js";
import { offersRouter } from "./routes/offers.routes.js";
import { locationsRouter } from "./routes/locations.routes.js";
import { connectionsRouter } from "./routes/connections.routes.js";
import { transactionsRouter } from "./routes/transactions.routes.js";
import { commentsRouter } from "./routes/comments.routes.js";
import { boardRouter } from "./routes/board.routes.js";
import { agreementsRouter } from "./routes/agreements.routes.js";

runMigrations();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Signup/login don't require a session yet — everything after this does.
app.use("/api/auth", authRouter);
app.use("/api/profiles", requireAuth, profilesRouter);
app.use("/api/offers", requireAuth, offersRouter);
app.use("/api/locations", requireAuth, locationsRouter);
app.use("/api/connections", requireAuth, connectionsRouter);
app.use("/api/transactions", requireAuth, transactionsRouter);
app.use("/api/comments", requireAuth, commentsRouter);
app.use("/api/board", requireAuth, boardRouter);
app.use("/api/agreements", requireAuth, agreementsRouter);

// Must be registered last so it catches errors thrown by the routes above.
app.use(errorHandler);

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`WholeHearted Village API listening on http://localhost:${PORT}`);
});
