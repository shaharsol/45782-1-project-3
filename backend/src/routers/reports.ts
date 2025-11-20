import { Router } from "express";
import { getVacationsReport, downloadCSV } from "../controllers/reports/controller";
import { verifyToken, verifyAdmin } from "../middlewares/auth";

const router = Router();

router.get('/', verifyToken, verifyAdmin, getVacationsReport);
router.get('/csv', verifyToken, verifyAdmin, downloadCSV);

export default router;

