import { Router } from "express";
import { followVacation, unfollowVacation } from "../controllers/followers/controller";
import { vacationIdParamValidator } from "../controllers/followers/validator";
import { verifyToken } from "../middlewares/auth";
import paramValidation from "../middlewares/param-validation";

const router = Router();

router.post('/:vacationId', verifyToken, paramValidation(vacationIdParamValidator), followVacation);
router.delete('/:vacationId', verifyToken, paramValidation(vacationIdParamValidator), unfollowVacation);

export default router;

