import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, reviewsTable } from "@workspace/db";
import {
  SubmitReviewBody,
  UpdateReviewStatusBody,
  UpdateReviewStatusParams,
  ToggleReviewPinBody,
  ToggleReviewPinParams,
  DeleteReviewParams,
  ListReviewsQueryParams,
} from "@workspace/api-zod";
import { adminAuthMiddleware } from "../lib/auth";
import { sendNewReviewEmail } from "../lib/email";

const router: IRouter = Router();

function serializeReview(r: typeof reviewsTable.$inferSelect) {
  return {
    id: r.id,
    name: r.name,
    rating: r.rating,
    message: r.message,
    photoUrl: r.photoUrl ?? null,
    city: r.city ?? null,
    status: r.status,
    isPinned: r.isPinned,
    createdAt: r.createdAt.toISOString(),
  };
}

// Public: submit a review
router.post("/reviews", async (req, res): Promise<void> => {
  const parsed = SubmitReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [review] = await db
    .insert(reviewsTable)
    .values({
      name: parsed.data.name,
      rating: parsed.data.rating,
      message: parsed.data.message,
      photoUrl: parsed.data.photoUrl ?? null,
      city: parsed.data.city ?? null,
      status: "pending",
      isPinned: false,
    })
    .returning();

  // fire-and-forget email
  sendNewReviewEmail(review).catch(() => {});
  res.status(201).json(serializeReview(review));
});

// Public: list approved reviews
router.get("/reviews/approved", async (_req, res): Promise<void> => {
  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.status, "approved"))
    .orderBy(reviewsTable.isPinned, reviewsTable.createdAt);
  res.json(reviews.map(serializeReview));
});

// Admin: list all reviews with optional status filter
router.get("/reviews", adminAuthMiddleware, async (req, res): Promise<void> => {
  const parsed = ListReviewsQueryParams.safeParse(req.query);
  let query = db.select().from(reviewsTable);
  if (parsed.success && parsed.data.status) {
    query = query.where(eq(reviewsTable.status, parsed.data.status)) as typeof query;
  }
  const reviews = await query.orderBy(reviewsTable.createdAt);
  res.json(reviews.map(serializeReview));
});

// Admin: update review status
router.patch("/reviews/:id/status", adminAuthMiddleware, async (req, res): Promise<void> => {
  const params = UpdateReviewStatusParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const body = UpdateReviewStatusBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const [review] = await db
    .update(reviewsTable)
    .set({ status: body.data.status })
    .where(eq(reviewsTable.id, params.data.id))
    .returning();
  if (!review) { res.status(404).json({ error: "Review not found" }); return; }
  res.json(serializeReview(review));
});

// Admin: toggle pin
router.patch("/reviews/:id/pin", adminAuthMiddleware, async (req, res): Promise<void> => {
  const params = ToggleReviewPinParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const body = ToggleReviewPinBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const [review] = await db
    .update(reviewsTable)
    .set({ isPinned: body.data.isPinned })
    .where(eq(reviewsTable.id, params.data.id))
    .returning();
  if (!review) { res.status(404).json({ error: "Review not found" }); return; }
  res.json(serializeReview(review));
});

// Admin: delete review
router.delete("/reviews/:id", adminAuthMiddleware, async (req, res): Promise<void> => {
  const params = DeleteReviewParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [deleted] = await db
    .delete(reviewsTable)
    .where(eq(reviewsTable.id, params.data.id))
    .returning();
  if (!deleted) { res.status(404).json({ error: "Review not found" }); return; }
  res.sendStatus(204);
});

export default router;
