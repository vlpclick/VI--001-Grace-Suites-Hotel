import { Router } from 'express';
import { submitContactInquiry } from '../controllers/contact.controller';
import { createRateLimiter } from '../middlewares/rateLimit.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createContactValidator } from '../validators/contact.validator';

const router = Router();
const contactLimiter = createRateLimiter({ max: 5, windowMs: 10 * 60_000, keyPrefix: 'contact' });

router.post('/', contactLimiter, validateBody(createContactValidator), submitContactInquiry);

export default router;
