import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyzeRouter from "./analyze";
import mlProxyRouter from "./ml-proxy";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyzeRouter);
router.use(mlProxyRouter);

export default router;
