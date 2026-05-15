import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, bookingsTable } from "@workspace/db";
import {
  CreateBookingBody,
  GetAvailableSlotsQueryParams,
} from "@workspace/api-zod";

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
    .where(eq(bookingsTable.preferredDate, date));

  const bookedTimes = new Set(existing.map((b) => b.timeSlot));

  const slots = ALL_SLOTS.map((slot) => ({
    ...slot,
    available: !bookedTimes.has(slot.time),
  }));

  res.json(slots);
});

router.post("/bookings", async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  // Check if slot is still available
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
    })
    .returning();

  req.log.info({ bookingId: booking.id }, "New consultation booking created");

  res.status(201).json({
    id: booking.id,
    fullName: booking.fullName,
    phone: booking.phone,
    email: booking.email,
    service: booking.service,
    preferredDate: booking.preferredDate,
    timeSlot: booking.timeSlot,
    budgetRange: booking.budgetRange,
    projectLocation: booking.projectLocation,
    message: booking.message ?? null,
    createdAt: booking.createdAt.toISOString(),
  });
});

export default router;
