import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bookingsRouter from "./bookings";
import reviewsRouter from "./reviews";
import contactsRouter from "./contacts";
import adminRouter from "./admin";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bookingsRouter);
router.use(reviewsRouter);
router.use(contactsRouter);
router.use(adminRouter);
router.use(chatRouter);

export default router;
