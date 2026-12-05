
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { userRepository } from "../users/user.repository.js";
import { sendEmail } from "../../utils/mailer.js";
import { config } from "../../config/env.js";
import { AppError } from "../../utils/app-error.js";
import { successResponse } from "../../utils/response.js";

const LABEL = {
  BLOG: "Blog post",
  QUESTION: "Question",
  SOLUTION: "Solution",
  FEEDBACK: "Feedback",
} as const;

const bodySchema = z.object({
  kind: z.enum(["BLOG", "QUESTION", "SOLUTION", "FEEDBACK"]),
  title: z.string().trim().min(3).max(120),
  message: z.string().trim().min(20).max(5000),
  displayName: z.string().trim().max(60).optional(),
  canPublish: z.boolean(),
});

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_PER_DAY = 5;
const sent = new Map<string, number[]>(); // userId -> send times (resets on restart, which is fine)

export const contributeRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/contribute",
    {
      preHandler: requireAuth,
      config: { rateLimit: { max: 10, timeWindow: "1 hour" } },
      schema: { body: bodySchema },
    },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const user = await userRepository.findById(userId);
      if (!user) throw new AppError("Unauthorized", 401);
      if (!user.emailVerifiedAt) {
        throw new AppError("Please confirm your email first, then you can send us your post.", 403);
      }
      if (!config.contributeTo) {
        throw new AppError("Sending is not available right now", 503);
      }

      const now = Date.now();
      const recent = (sent.get(userId) ?? []).filter((t) => now - t < DAY_MS);
      if (recent.length >= MAX_PER_DAY) {
        throw new AppError("You have sent a few messages today. Please try again tomorrow.", 429);
      }

      const { kind, title, message, displayName, canPublish } = request.body;

      const wordCount = message.split(/\s+/).filter(Boolean).length;
      if (wordCount > 600) {
        throw new AppError("Please keep your message to 600 words or fewer.", 400);
      }

      const ok = await sendEmail({
        to: config.contributeTo,
        replyTo: user.email,
        subject: `[TradeCore ${LABEL[kind]}] ${title}`,
        text:
          `Type: ${LABEL[kind]}\n` +
          `From (verified email): ${user.email}\n` +
          `Name to show: ${displayName || "(not given)"}\n` +
          `Allowed to publish if selected: ${canPublish ? "yes" : "no"}\n\n` +
          `Title: ${title}\n\n${message}\n\n` +
          `---\nReply to this email to answer them.`,
      });
      if (!ok) throw new AppError("Could not send right now. Please try again in a while.", 502);

      recent.push(now);
      sent.set(userId, recent);
      return successResponse({ message: "Thank you! We read every message and will reply if it fits." });
    }
  );
};
