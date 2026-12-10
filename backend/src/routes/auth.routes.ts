import { Router } from 'express';
import { login, register } from '../controllers/auth.controller';
import { validateBody } from '../middlewares/validate.middleware';
import { loginValidator, registerValidator } from '../validators/auth.validator';

const router = Router();

router.post('/register', validateBody(registerValidator), register);
router.post('/login', validateBody(loginValidator), login);

export default router;
