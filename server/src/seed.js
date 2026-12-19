import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import JobRole from './models/JobRole.js';

const SEED_ADMIN_EMAIL = 'placement.officer@campus.edu';

const SEED_JOBS = [
  {
    title: 'Full-Stack MERN Developer',
    company: 'CloudPulse Labs',
    description:
      'Build scalable student and enterprise SaaS dashboards with React, Node.js, Express, and MongoDB Atlas.',
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Tailwind CSS'],
  },
  {
    title: 'Backend Engineer (Node.js)',
    company: 'FinStack Technologies',
    description:
      'Design resilient microservices, JWT authentication flows, Zod validation pipelines, and high-throughput MongoDB queries.',
    requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Redis', 'Docker'],
  },
  {
    title: 'Frontend React Engineer',
    company: 'PixelCraft Systems',
    description:
      'Craft accessible, responsive web interfaces using React, JavaScript, React Router, and Tailwind CSS.',
    requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'Accessibility', 'Axios', 'Git'],
  },
  {
    title: 'Associate AI Application Engineer',
    company: 'NovaMind AI',
    description:
      'Integrate LLM structured JSON outputs into full-stack Node.js backends and build interactive evaluation UIs.',
    requiredSkills: ['Node.js', 'React', 'Prompt Engineering', 'JSON Schema', 'Python', 'REST APIs'],
  },
  {
    title: 'Data & SAS Analytics Intern',
    company: 'MetricCore Analytics',
    description:
      'Support data preparation, statistical modeling, SQL querying, Python scripting, and dashboard reporting.',
    requiredSkills: ['Python', 'SQL', 'SAS', 'Statistics', 'Excel', 'Data Visualization'],
  },
  {
    title: 'Software Development Engineer Intern',
    company: 'CoreGrid Solutions',
    description:
      'Collaborate on full-stack feature sprints, write automated tests, and optimize database indexing in MongoDB.',
    requiredSkills: ['JavaScript', 'Data Structures', 'React', 'MongoDB', 'Git'],
  },
];

async function seed() {
  try {
    await connectDB();

    let admin = await User.findOne({ email: SEED_ADMIN_EMAIL });
    if (!admin) {
      const passwordHash = await bcrypt.hash('admin123', 10);
      admin = await User.create({
        name: 'Dr. Meera Nair (T&P)',
        email: SEED_ADMIN_EMAIL,
        passwordHash,
        authProvider: 'local',
        role: 'admin',
      });
      console.log(`Created seed admin: ${SEED_ADMIN_EMAIL}`);
    } else {
      console.log(`Seed admin already exists: ${SEED_ADMIN_EMAIL}`);
    }

    let inserted = 0;
    for (const jobData of SEED_JOBS) {
      const exists = await JobRole.findOne({
        title: jobData.title,
        company: jobData.company,
      });
      if (!exists) {
        await JobRole.create({
          ...jobData,
          isActive: true,
          createdBy: admin._id,
        });
        inserted += 1;
      }
    }

    const totalActive = await JobRole.countDocuments({ isActive: true });
    console.log(`Seeded ${inserted} new job roles. Total active job roles: ${totalActive}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
