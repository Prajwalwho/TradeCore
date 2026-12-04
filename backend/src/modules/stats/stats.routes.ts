import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { and, count, isNotNull, ne, notLike } from "drizzle-orm";
import { db } from "../../db/postgres.js";
import { trades, users } from "../../db/schema.js";
import { MM_EMAIL } from "../market-maker/market-maker.service.js";
import { successResponse } from "../../utils/response.js";
import { CATALOG } from "../../config/catalog.js";

type PublicStats = { traders: number; trades: number; stocks: number };

const CACHE_MS = 5 * 60_000;
let cached: { at: number; data: PublicStats } | null = null;

async function load(): Promise<PublicStats> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;

  // Real people only: verified email, not the market-maker bot, not test accounts.
  const [u] = await db
    .select({ n: count() })
    .from(users)
    .where(
      and(
        isNotNull(users.emailVerifiedAt),
        ne(users.email, MM_EMAIL),
        notLike(users.email, "%@test.local")
      )
    );
  const [t] = await db.select({ n: count() }).from(trades);

   const data = { traders: u?.n ?? 0, trades: t?.n ?? 0, stocks: CATALOG.length };
  cached = { at: Date.now(), data };
  return data;
}

export const statsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/public-stats", async (_request, reply) => {
    let data: PublicStats;
    try {
      data = await load();
    } catch {
      // A database hiccup must never break the landing page: serve the last known numbers.
      data = cached?.data ?? { traders: 0, trades: 0, stocks: CATALOG.length };
    }
    reply.header("Cache-Control", "public, max-age=300");
    return successResponse(data);
  });
};