import { z } from "zod";

const isWholeCents = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

export const placeOrderSchema = z
  .object({
    symbol: z.string().min(1),
    side: z.enum(["BUY", "SELL"]),
    type: z.enum(["MARKET", "LIMIT"]),
    quantity: z.number().int().positive(),
    price: z.number().positive().optional(),
  })
  .refine((o) => o.type !== "LIMIT" || o.price !== undefined, {
    message: "price is required for LIMIT orders",
    path: ["price"],
  })
  .refine((o) => o.type !== "MARKET" || o.price === undefined, {
    message: "MARKET orders must not include a price",
    path: ["price"],
  })
  .refine((o) => o.price === undefined || isWholeCents(o.price), {
    message: "price must be a multiple of 0.01",
    path: ["price"],
  });

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const orderResponseSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  side: z.enum(["BUY", "SELL"]),
  type: z.enum(["MARKET", "LIMIT"]),
      quantity: z.number().int().positive().max(100_000),
  filledQuantity: z.number(),
  price: z.string().nullable(),
  status: z.enum(["PENDING", "PARTIALLY_FILLED", "FILLED", "CANCELLED", "REJECTED"]),
  createdAt: z.string(),
  avgFillPrice: z.string().nullable(),
});

export const placeOrderResponseSchema = z.object({
  success: z.literal(true),
  data: orderResponseSchema,
});

export const listOrdersResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(orderResponseSchema),
});