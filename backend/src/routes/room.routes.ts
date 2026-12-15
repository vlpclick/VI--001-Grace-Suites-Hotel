import { Router } from 'express';
import { getAvailableRooms, getRoomBySlug, getRooms } from '../controllers/room.controller';

const router = Router();

router.get('/', getRooms);
router.get('/availability', getAvailableRooms);
router.get('/:slug', getRoomBySlug);

export default router;
