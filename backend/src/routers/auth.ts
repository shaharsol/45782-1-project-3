import { Router } from "express";
import { register, login } from "../controllers/auth/controller";
import { registerValidator, loginValidator } from "../controllers/auth/validator";
import validation from "../middlewares/validation";

const router = Router();

router.post('/register', validation(registerValidator), register);
router.post('/login', validation(loginValidator), login);

export default router;

