import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "../config/env.js";
import * as schema from "./schema.js";

export const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  database: config.database.name,
  ...(config.database.ssl ? { ssl: true } : {}),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

// A dropped idle connection must not crash the whole server.
pool.on("error", (err) => console.error("[postgres] idle client error:", err.message));

export const db = drizzle(pool, { schema });