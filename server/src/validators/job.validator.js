import { z } from 'zod';

export const createJobSchema = z.object({
  title: z
    .string({ required_error: 'Job title is required' })
    .trim()
    .min(2, 'Job title must be at least 2 characters')
    .max(120, 'Job title must not exceed 120 characters'),
  company: z
    .string({ required_error: 'Company name is required' })
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(120, 'Company name must not exceed 120 characters'),
  description: z
    .string({ required_error: 'Job description is required' })
    .trim()
    .min(10, 'Job description must be at least 10 characters')
    .max(5000, 'Job description must not exceed 5000 characters'),
  requiredSkills: z
    .array(
      z
        .string({ required_error: 'Skill must be a string' })
        .trim()
        .min(1, 'Skill cannot be empty')
    )
    .min(1, 'At least one required skill must be provided'),
});

export const updateJobSchema = createJobSchema
  .extend({
    isActive: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update the job role',
  });

export const jobQuerySchema = z.object({
  page: z.coerce
    .number()
    .int('Page must be an integer')
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z.coerce
    .number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(50, 'Limit must not exceed 50')
    .default(10),
  search: z
    .string()
    .trim()
    .max(100, 'Search query must not exceed 100 characters')
    .optional()
    .default(''),
  sortBy: z
    .enum(['newest', 'oldest', 'title', 'company'])
    .optional()
    .default('newest'),
});
