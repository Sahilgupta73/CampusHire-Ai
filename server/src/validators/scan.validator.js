import { z } from 'zod';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export const createScanSchema = z.object({
  jobRoleId: z
    .string({ required_error: 'jobRoleId is required' })
    .trim()
    .min(1, 'jobRoleId is required')
    .regex(OBJECT_ID_REGEX, 'jobRoleId must be a valid MongoDB ObjectId'),
});

export const llmScanOutputSchema = z.object({
  heuristicScore: z.number().min(0).max(100),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  feedback: z.string().min(1),
});
