import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bookingsRouter from "./bookings";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bookingsRouter);
router.use(chatRouter);

export default router;
