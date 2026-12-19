import { Router } from 'express';
import {
  createJob,
  deactivateJob,
  getJobs,
  updateJob,
} from '../controllers/job.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/rbac.middleware.js';
import {
  validateBody,
  validateQuery,
} from '../middlewares/validate.middleware.js';
import {
  createJobSchema,
  jobQuerySchema,
  updateJobSchema,
} from '../validators/job.validator.js';

const router = Router();

// Public job listings
router.get('/', validateQuery(jobQuerySchema), getJobs);

// Admin-only job management
router.post(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  validateBody(createJobSchema),
  createJob
);
router.patch(
  '/:id',
  verifyToken,
  authorizeRoles('admin'),
  validateBody(updateJobSchema),
  updateJob
);
router.delete(
  '/:id',
  verifyToken,
  authorizeRoles('admin'),
  deactivateJob
);

export default router;
