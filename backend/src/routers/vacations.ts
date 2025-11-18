import { Router } from "express";
import { getAllVacations, getVacationById, createVacation, updateVacation, deleteVacation } from "../controllers/vacations/controller";
import { vacationIdValidator, createVacationValidator, updateVacationValidator } from "../controllers/vacations/validator";
import { verifyToken, verifyAdmin } from "../middlewares/auth";
import paramValidation from "../middlewares/param-validation";
import validation from "../middlewares/validation";
import fileUploader from "../middlewares/upload";

const router = Router();

router.get('/', verifyToken, getAllVacations);
router.get('/:id', verifyToken, paramValidation(vacationIdValidator), getVacationById);
router.post('/', verifyToken, verifyAdmin, fileUploader, validation(createVacationValidator), createVacation);
router.put('/:id', verifyToken, verifyAdmin, paramValidation(vacationIdValidator), fileUploader, validation(updateVacationValidator), updateVacation);
router.delete('/:id', verifyToken, verifyAdmin, paramValidation(vacationIdValidator), deleteVacation);

export default router;

