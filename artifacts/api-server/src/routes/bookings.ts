import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, bookingsTable, actionTokensTable } from "@workspace/db";
import {
  CreateBookingBody,
  GetAvailableSlotsQueryParams,
  UpdateBookingStatusBody,
  UpdateBookingStatusParams,
  PerformBookingActionParams,
  ListBookingsQueryParams,
} from "@workspace/api-zod";
import { adminAuthMiddleware } from "../lib/auth";
import { sendNewBookingEmail, sendBookingStatusEmail } from "../lib/email";
import crypto from "crypto";

const router: IRouter = Router();

const ALL_SLOTS = [
  { time: "10:00", label: "10:00 AM" },
  { time: "11:00", label: "11:00 AM" },
  { time: "12:00", label: "12:00 PM" },
  { time: "14:00", label: "2:00 PM" },
  { time: "15:00", label: "3:00 PM" },
  { time: "16:00", label: "4:00 PM" },
  { time: "17:00", label: "5:00 PM" },
  { time: "18:00", label: "6:00 PM" },
];

function serializeBooking(b: typeof bookingsTable.$inferSelect) {
  return {
    id: b.id,
    fullName: b.fullName,
    phone: b.phone,
    email: b.email,
    service: b.service,
    preferredDate: b.preferredDate,
    timeSlot: b.timeSlot,
    budgetRange: b.budgetRange,
    projectLocation: b.projectLocation,
    message: b.message ?? null,
    status: b.status,
    createdAt: b.createdAt.toISOString(),
  };
}

// Public: get available slots for a date
router.get("/bookings/slots", async (req, res): Promise<void> => {
  const parsed = GetAvailableSlotsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { date } = parsed.data;
  const existing = await db
    .select({ timeSlot: bookingsTable.timeSlot })
    .from(bookingsTable)
    .where(and(eq(bookingsTable.preferredDate, date), eq(bookingsTable.status, "pending")));

  const bookedTimes = new Set(existing.map((b) => b.timeSlot));
  const slots = ALL_SLOTS.map((slot) => ({
    ...slot,
    available: !bookedTimes.has(slot.time),
  }));
  res.json(slots);
});

// Email one-click action token handler — must be before /bookings/:id routes
router.get("/bookings/action/:token", async (req, res): Promise<void> => {
  const params = PerformBookingActionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid token" });
    return;
  }

  const [tokenRow] = await db
    .select()
    .from(actionTokensTable)
    .where(eq(actionTokensTable.token, params.data.token));

  if (!tokenRow) {
    res.status(400).json({ error: "Token not found or already used" });
    return;
  }
  if (tokenRow.usedAt) {
    res.status(400).json({ error: "Token already used" });
    return;
  }
  if (new Date() > tokenRow.expiresAt) {
    res.status(400).json({ error: "Token expired" });
    return;
  }

  const [booking] = await db
    .update(bookingsTable)
    .set({ status: tokenRow.action })
    .where(eq(bookingsTable.id, tokenRow.bookingId))
    .returning();

  await db
    .update(actionTokensTable)
    .set({ usedAt: new Date() })
    .where(eq(actionTokensTable.id, tokenRow.id));

  if (booking) {
    sendBookingStatusEmail(booking).catch(() => {});
  }

  res.json({ success: true, message: `Booking has been ${tokenRow.action}.` });
});

// Admin: list all bookings
router.get("/bookings", adminAuthMiddleware, async (req, res): Promise<void> => {
  const parsed = ListBookingsQueryParams.safeParse(req.query);
  let rows = await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);

  if (parsed.success) {
    if (parsed.data.status) {
      rows = rows.filter((b) => b.status === parsed.data.status);
    }
    if (parsed.data.search) {
      const q = parsed.data.search.toLowerCase();
      rows = rows.filter(
        (b) =>
          b.fullName.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q) ||
          b.service.toLowerCase().includes(q)
      );
    }
  }

  res.json(rows.map(serializeBooking));
});

// Public: create booking
router.post("/bookings", async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const data = parsed.data;

  const existing = await db
    .select()
    .from(bookingsTable)
    .where(
      and(
        eq(bookingsTable.preferredDate, data.preferredDate),
        eq(bookingsTable.timeSlot, data.timeSlot)
      )
    );

  if (existing.length > 0) {
    res.status(409).json({ error: "This time slot is already booked. Please choose another." });
    return;
  }

  const [booking] = await db
    .insert(bookingsTable)
    .values({
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      service: data.service,
      preferredDate: data.preferredDate,
      timeSlot: data.timeSlot,
      budgetRange: data.budgetRange,
      projectLocation: data.projectLocation,
      message: data.message ?? null,
      status: "pending",
    })
    .returning();

  // Create one-click action tokens (48hr expiry)
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
  await db.insert(actionTokensTable).values([
    { token: `${booking.id}_confirmed`, bookingId: booking.id, action: "confirmed", expiresAt },
    { token: `${booking.id}_rejected`,  bookingId: booking.id, action: "rejected",  expiresAt },
    { token: `${booking.id}_completed`, bookingId: booking.id, action: "completed", expiresAt },
  ]);

  sendNewBookingEmail(booking).catch(() => {});
  req.log.info({ bookingId: booking.id }, "New consultation booking created");
  res.status(201).json(serializeBooking(booking));
});

// Admin: update booking status
router.patch("/bookings/:id/status", adminAuthMiddleware, async (req, res): Promise<void> => {
  const params = UpdateBookingStatusParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const body = UpdateBookingStatusBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const [booking] = await db
    .update(bookingsTable)
    .set({ status: body.data.status })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }

  sendBookingStatusEmail(booking).catch(() => {});
  res.json(serializeBooking(booking));
});

export default router;
