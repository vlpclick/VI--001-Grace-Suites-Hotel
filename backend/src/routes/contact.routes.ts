import { Router } from 'express';
import { submitContactInquiry } from '../controllers/contact.controller';
import { validateBody } from '../middlewares/validate.middleware';
import { createContactValidator } from '../validators/contact.validator';

const router = Router();

router.post('/', validateBody(createContactValidator), submitContactInquiry);

export default router;
