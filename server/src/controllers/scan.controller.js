import JobRole from '../models/JobRole.js';
import ResumeScan from '../models/ResumeScan.js';
import { analyzeResumeWithLLM } from '../services/llm.service.js';

/**
 * Extract plain text from an in-memory PDF Buffer using pdf-parse v2.
 * Dynamically imported so serverless cold starts don't load pdfjs-dist/canvas unless needed.
 */
async function extractPdfText(buffer) {
  const { PDFParse } = await import('pdf-parse');
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return (result?.text || '').trim();
  } finally {
    await parser.destroy().catch(() => {});
  }
}

/**
 * POST /api/scans
 * Upload a PDF resume, extract text, analyze against an active JobRole, and persist ResumeScan.
 */
export async function createScan(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'Resume PDF file is required (field name: "resume").',
      });
    }

    const { jobRoleId } = req.body;
    const jobRole = await JobRole.findOne({ _id: jobRoleId, isActive: true });
    if (!jobRole) {
      return res.status(404).json({
        message: 'Active job role not found.',
      });
    }

    let resumeText = '';
    try {
      resumeText = await extractPdfText(req.file.buffer);
    } catch {
      return res.status(400).json({
        message: 'Unable to parse the uploaded PDF file. Please ensure it is a valid, unencrypted PDF.',
      });
    }

    if (!resumeText) {
      return res.status(400).json({
        message: 'No readable text could be extracted from this PDF. Please upload a text-based PDF resume.',
      });
    }

    const analysis = await analyzeResumeWithLLM(resumeText, jobRole);

    const createdScan = await ResumeScan.create({
      userId: req.user._id,
      jobRoleId: jobRole._id,
      heuristicScore: analysis.heuristicScore,
      matchedSkills: analysis.matchedSkills,
      missingSkills: analysis.missingSkills,
      feedback: analysis.feedback,
    });

    const populatedScan = await ResumeScan.findById(createdScan._id).populate(
      'jobRoleId',
      'title company requiredSkills'
    );

    return res.status(201).json({
      scan: populatedScan,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/scans/my
 * Return authenticated user's personal ResumeScan history newest first.
 */
export async function getMyScans(req, res, next) {
  try {
    const scans = await ResumeScan.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('jobRoleId', 'title company requiredSkills');

    return res.status(200).json({
      scans,
    });
  } catch (error) {
    return next(error);
  }
}
