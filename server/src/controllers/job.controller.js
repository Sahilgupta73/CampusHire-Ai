import mongoose from 'mongoose';
import JobRole from '../models/JobRole.js';

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  title: { title: 1, createdAt: -1 },
  company: { company: 1, createdAt: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/jobs
 * Public paginated, searchable, and sortable active job roles.
 */
export async function getJobs(req, res, next) {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'newest',
    } = req.validatedQuery || req.query;

    const filter = { isActive: true };

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { requiredSkills: regex },
      ];
    }

    const sort = SORT_OPTIONS[sortBy] || SORT_OPTIONS.newest;
    const total = await JobRole.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const jobs = await JobRole.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      jobs,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/jobs
 * Create a new job role (Admin only).
 */
export async function createJob(req, res, next) {
  try {
    const { title, company, description, requiredSkills } = req.body;

    const job = await JobRole.create({
      title,
      company,
      description,
      requiredSkills,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      job,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/jobs/:id
 * Update an existing job role (Admin only).
 */
export async function updateJob(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid job role ID.',
      });
    }

    const job = await JobRole.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!job) {
      return res.status(404).json({
        message: 'Job role not found.',
      });
    }

    return res.status(200).json({
      job,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/jobs/:id
 * Soft-deactivate a job role (Admin only).
 */
export async function deactivateJob(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid job role ID.',
      });
    }

    const job = await JobRole.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({
        message: 'Job role not found.',
      });
    }

    return res.status(200).json({
      message: 'Job role deactivated.',
      job,
    });
  } catch (error) {
    return next(error);
  }
}
