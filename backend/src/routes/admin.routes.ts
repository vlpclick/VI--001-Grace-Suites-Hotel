import { Router } from 'express';
import { ROLES } from '../constants/roles';
import {
  getAdminOverview,
  listAdminLeads,
  listAdminReservations,
  listAdminRooms,
  syncAdminRooms,
  updateAdminLeadStatus,
  updateAdminReservationStatus,
  updateAdminRooms,
} from '../controllers/admin.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';

const router = Router();

router.use(authenticate, authorizeRoles(ROLES.ADMIN, ROLES.STAFF));

router.get('/overview', getAdminOverview);
router.get('/leads', listAdminLeads);
router.patch('/leads/:id', updateAdminLeadStatus);
router.get('/rooms', listAdminRooms);
router.put('/rooms', updateAdminRooms);
router.post('/rooms/sync', syncAdminRooms);
router.get('/reservations', listAdminReservations);
router.patch('/reservations/:reference', updateAdminReservationStatus);

export default router;
