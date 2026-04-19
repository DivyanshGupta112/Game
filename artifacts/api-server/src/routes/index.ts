import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import timetablesRouter from "./timetables";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(timetablesRouter);

export default router;
