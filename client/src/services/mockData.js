/**
 * Synthetic Day 2 mock datasets matching the PRD Mongoose schemas.
 * Used by jobService.js and scanService.js prior to Day 3 Express/MongoDB wiring.
 */

export const MOCK_JOB_ROLES = [
  {
    _id: 'job-101',
    title: 'Full-Stack MERN Developer',
    company: 'CloudPulse Labs',
    description:
      'Build scalable student and enterprise SaaS dashboards with React, Node.js, Express, and MongoDB Atlas.',
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Tailwind CSS'],
    isActive: true,
    createdAt: '2026-12-10T09:30:00.000Z',
  },
  {
    _id: 'job-102',
    title: 'Backend Engineer (Node.js)',
    company: 'FinStack Technologies',
    description:
      'Design resilient microservices, JWT authentication flows, Zod validation pipelines, and high-throughput MongoDB queries.',
    requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Redis', 'Docker'],
    isActive: true,
    createdAt: '2026-12-12T11:00:00.000Z',
  },
  {
    _id: 'job-103',
    title: 'Frontend React Engineer',
    company: 'PixelCraft Systems',
    description:
      'Craft accessible, responsive web interfaces using React, TypeScript/JavaScript, React Router, and Tailwind CSS.',
    requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'Accessibility', 'Axios', 'Git'],
    isActive: true,
    createdAt: '2026-12-14T08:15:00.000Z',
  },
  {
    _id: 'job-104',
    title: 'Associate AI Application Engineer',
    company: 'NovaMind AI',
    description:
      'Integrate LLM structured JSON outputs into full-stack Node.js backends and build interactive evaluation UIs.',
    requiredSkills: ['Node.js', 'React', 'Prompt Engineering', 'JSON Schema', 'Python', 'REST APIs'],
    isActive: true,
    createdAt: '2026-12-15T14:20:00.000Z',
  },
  {
    _id: 'job-105',
    title: 'Junior DevOps & Cloud Engineer',
    company: 'SkyBridge Infra',
    description:
      'Automate CI/CD pipelines, containerize Node/React apps with Docker, and monitor production health endpoints.',
    requiredSkills: ['Docker', 'Linux', 'GitHub Actions', 'AWS', 'Node.js', 'Nginx'],
    isActive: true,
    createdAt: '2026-12-16T16:45:00.000Z',
  },
  {
    _id: 'job-106',
    title: 'Software Development Engineer Intern',
    company: 'CoreGrid Solutions',
    description:
      'Collaborate on full-stack feature sprints, write unit tests, and optimize database indexing in MongoDB.',
    requiredSkills: ['JavaScript', 'Data Structures', 'React', 'MongoDB', 'Git'],
    isActive: true,
    createdAt: '2026-12-17T10:05:00.000Z',
  },
];

export const MOCK_RESUME_SCANS = [
  {
    _id: 'scan-201',
    userId: 'demo-student-1',
    jobRoleId: 'job-101',
    jobTitle: 'Full-Stack MERN Developer',
    company: 'CloudPulse Labs',
    fileName: 'aarav_sharma_resume.pdf',
    heuristicScore: 83,
    matchedSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    missingSkills: ['REST APIs'],
    feedback:
      'Strong MERN project foundation with clear React and MongoDB experience. Explicitly highlight RESTful API versioning, status codes, and error-handling patterns in your project bullets.',
    createdAt: '2026-12-16T12:10:00.000Z',
  },
  {
    _id: 'scan-202',
    userId: 'demo-student-1',
    jobRoleId: 'job-102',
    jobTitle: 'Backend Engineer (Node.js)',
    company: 'FinStack Technologies',
    fileName: 'aarav_sharma_resume.pdf',
    heuristicScore: 67,
    matchedSkills: ['Node.js', 'Express', 'MongoDB', 'JWT'],
    missingSkills: ['Redis', 'Docker'],
    feedback:
      'Good backend authentication and Express knowledge. Adding a caching layer (Redis) or containerizing one of your academic projects with Docker will significantly strengthen your profile.',
    createdAt: '2026-12-17T15:40:00.000Z',
  },
];

export const MOCK_ADMIN_ANALYTICS = {
  totalStudents: 148,
  totalScans: 412,
  averageHeuristicScore: 71,
  activeJobRoles: 6,
  topMissingSkills: [
    { skill: 'Docker', count: 94, percentage: 64 },
    { skill: 'Redis', count: 81, percentage: 55 },
    { skill: 'Accessibility', count: 68, percentage: 46 },
    { skill: 'REST APIs', count: 52, percentage: 35 },
    { skill: 'GitHub Actions', count: 47, percentage: 32 },
  ],
};

export const MOCK_INTERVIEW_BANK = {
  'job-101': [
    'Walk me through how you structure an Express + MongoDB backend so controllers, services, and validation stay cleanly separated.',
    'Why would you store a JWT inside an httpOnly cookie instead of localStorage, and what CORS settings are required for it to work?',
    'How do you design Mongoose schemas when deciding between referencing (ObjectId) vs. embedding subdocuments?',
    'In React, how do you prevent redundant API calls and show accessible loading and error states during asynchronous fetches?',
    'Describe a performance bottleneck you could hit on a paginated MongoDB collection and how compound indexes help solve it.',
  ],
  'job-102': [
    'Explain how middleware chaining works in Express and how you implement role-based access control (RBAC).',
    'How do you validate incoming request bodies and query parameters before they touch your database layer?',
    'What happens when a database connection fails or an external LLM API times out—how should your backend respond?',
    'Compare horizontal scaling considerations for stateless JWT auth versus server-side sessions.',
    'How would you use Redis to cache read-heavy endpoints like public job listings without serving stale data?',
  ],
  default: [
    'Tell me about a full-stack or academic software project you built end-to-end and the hardest technical decision you made.',
    'How do you ensure form accessibility and clear validation feedback in modern React applications?',
    'Explain how HTTP status codes (400, 401, 403, 404, 500) guide both backend API design and frontend error handling.',
    'How do you approach debugging an issue that spans both your React client and your Node/Express API?',
    'What strategies do you use to write modular, maintainable code when working under tight placement deadlines?',
  ],
};
