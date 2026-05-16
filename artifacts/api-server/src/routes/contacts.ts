import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, contactsTable } from "@workspace/db";
import {
  SubmitContactBody,
  ListContactsQueryParams,
  MarkContactRepliedParams,
  DeleteContactParams,
} from "@workspace/api-zod";
import { adminAuthMiddleware } from "../lib/auth";
import { sendNewContactEmail } from "../lib/email";

const router: IRouter = Router();

function serializeContact(c: typeof contactsTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    service: c.service,
    message: c.message,
    isReplied: c.isReplied,
    createdAt: c.createdAt.toISOString(),
  };
}

// Public: submit contact form
router.post("/contacts", async (req, res): Promise<void> => {
  const parsed = SubmitContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [contact] = await db
    .insert(contactsTable)
    .values({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      service: parsed.data.service,
      message: parsed.data.message,
      isReplied: false,
    })
    .returning();

  sendNewContactEmail(contact).catch(() => {});
  res.status(201).json(serializeContact(contact));
});

// Admin: list contacts with optional search/filter
router.get("/contacts", adminAuthMiddleware, async (req, res): Promise<void> => {
  const parsed = ListContactsQueryParams.safeParse(req.query);
  let rows = await db.select().from(contactsTable).orderBy(contactsTable.createdAt);

  if (parsed.success) {
    if (parsed.data.search) {
      const q = parsed.data.search.toLowerCase();
      rows = rows.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.service.toLowerCase().includes(q)
      );
    }
    if (parsed.data.replied !== undefined) {
      rows = rows.filter((c) => c.isReplied === parsed.data.replied);
    }
  }

  res.json(rows.map(serializeContact));
});

// Admin: mark as replied
router.patch("/contacts/:id/replied", adminAuthMiddleware, async (req, res): Promise<void> => {
  const params = MarkContactRepliedParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [contact] = await db
    .update(contactsTable)
    .set({ isReplied: true })
    .where(eq(contactsTable.id, params.data.id))
    .returning();
  if (!contact) { res.status(404).json({ error: "Contact not found" }); return; }
  res.json(serializeContact(contact));
});

// Admin: delete
router.delete("/contacts/:id", adminAuthMiddleware, async (req, res): Promise<void> => {
  const params = DeleteContactParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [deleted] = await db
    .delete(contactsTable)
    .where(eq(contactsTable.id, params.data.id))
    .returning();
  if (!deleted) { res.status(404).json({ error: "Contact not found" }); return; }
  res.sendStatus(204);
});

export default router;
