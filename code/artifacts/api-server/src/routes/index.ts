import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quotesRouter from "./quotes";
import jobsRouter from "./jobs";
import servicesRouter from "./services";
import jobTypesRouter from "./job-types";
import experienceLevelsRouter from "./experience-levels";
import settingsRouter from "./settings";
import portfolioRouter from "./portfolio";
import clientsRouter from "./clients";
import adminRouter from "./admin";
import cvStorageRouter from "./cv-storage";
import contactRouter from "./contact";
import storageRouter from "./storage";
import backupRouter from "./backup";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(backupRouter);
router.use(adminRouter);
router.use(cvStorageRouter);
router.use(quotesRouter);
router.use(jobsRouter);
router.use(servicesRouter);
router.use(jobTypesRouter);
router.use(experienceLevelsRouter);
router.use(settingsRouter);
router.use(portfolioRouter);
router.use(clientsRouter);
router.use(contactRouter);

export default router;
