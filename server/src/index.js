import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { pool } from "./db.js";
import serviceRoutes from "./routes/services.js";
import supportRoutes from "./routes/support.js";
import providerRoutes from "./routes/providers.js";
import reviewRoutes from "./routes/reviews.js";
import contactRoutes from "./routes/contact.js";
import adminRoutes from "./routes/admin.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    const [schemaRows] = await pool.query(
      `SELECT COUNT(DISTINCT table_name) AS table_count,
              MAX(table_name = 'providers' AND column_name = 'verification_status') AS has_provider_status
         FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name IN ('users', 'providers', 'services', 'offers')`
    );
    if (Number(schemaRows[0].table_count) < 4 || !schemaRows[0].has_provider_status) {
      return res.status(503).json({
        status: "error",
        error: "Database schema is incomplete. Run setup.sql and migration_ui.sql.",
      });
    }
    res.json({ status: "ok", db: rows });
  } catch (error) {
    console.error("Database health check failed:", error);
    res.status(503).json({ status: "error", error: "Database connection failed" });
  }
});

app.use("/api/services", serviceRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({
    error: err.status ? err.message : "Something went wrong on the server",
  });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`FixBee API running on http://localhost:${port}`));