const Job = require('../models/Job');
const User = require('../models/User');
const Organization = require('../models/Organization');

const SEED_JOBS = [
  {
    title: 'Senior Full Stack Engineer (React & Node.js)',
    company: 'TechFlow Innovations',
    department: 'Core Product Engineering',
    description: 'We are seeking a seasoned Full Stack Engineer to lead architecture on our real-time talent collaboration platform. You will spearhead front-end UI systems, build scalable Express microservices, and design high-throughput MongoDB data models.',
    responsibilities: [
      'Architect robust full-stack features using React 18 and Node.js microservices',
      'Optimize database queries and schema definitions across distributed MongoDB clusters',
      'Collaborate with product designers to implement pixel-perfect, accessible component systems',
      'Mentor associate developers and conduct rigorous peer code reviews',
    ],
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'REST API', 'Git'],
    preferredSkills: ['TypeScript', 'Docker', 'AWS', 'Tailwind CSS', 'Socket.IO'],
    qualifications: ['B.Tech / B.E in Computer Science, Information Technology or related field', '3+ years production software development experience'],
    eligibleBranches: ['Computer Science', 'Information Technology', 'Software Engineering', 'Electronics & Communication'],
    minCGPA: 7.0,
    maxBacklogs: 0,
    minExperience: 2,
    maxExperience: 6,
    salary: { min: 14, max: 22, currency: 'INR', period: 'LPA', isNegotiable: true },
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    workMode: 'Hybrid',
    jobType: 'Full-time',
    openingDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    closingDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
    expectedJoiningDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    status: 'Active',
    applicantsCount: 6,
  },
  {
    title: 'Frontend React Developer',
    company: 'CloudScale Dynamics',
    department: 'User Experience & Web',
    description: 'Join our high-velocity team building next-generation SaaS dashboards. You will implement intuitive user interfaces, optimize client performance, and deliver animated responsive layouts with Tailwind and Framer Motion.',
    responsibilities: [
      'Translate Figma wireframes into performant, clean React component hierarchies',
      'Manage complex client state and cache with React Hooks and context patterns',
      'Ensure cross-browser compatibility and responsive layout consistency across devices',
    ],
    requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS', 'Git'],
    preferredSkills: ['TypeScript', 'Framer Motion', 'Redux', 'REST API'],
    qualifications: ['Bachelor degree in Engineering or Computer Applications', 'Strong portfolio of deployed web applications'],
    eligibleBranches: ['Computer Science', 'Information Technology', 'Data Science', 'Any Technical Branch'],
    minCGPA: 6.5,
    maxBacklogs: 1,
    minExperience: 1,
    maxExperience: 4,
    salary: { min: 8, max: 14, currency: 'INR', period: 'LPA', isNegotiable: false },
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    workMode: 'Remote',
    jobType: 'Full-time',
    openingDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    expectedJoiningDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    status: 'Active',
    applicantsCount: 11,
  },
  {
    title: 'Backend Node.js & Cloud Engineer',
    company: 'Nexus Systems Global',
    department: 'Cloud Platform & Infrastructure',
    description: 'Looking for an experienced backend developer to craft resilient RESTful APIs, manage WebSocket streaming pipelines, and build database ingestion layers.',
    responsibilities: [
      'Develop scalable asynchronous backend services in Node.js and Express',
      'Implement real-time messaging using Socket.IO and Redis pub/sub channels',
      'Establish automated testing suites and CI/CD deployment automation',
    ],
    requiredSkills: ['Node.js', 'Express', 'MongoDB', 'REST API', 'Git', 'Linux'],
    preferredSkills: ['Docker', 'AWS', 'Python', 'Redis', 'CI/CD'],
    qualifications: ['B.Tech / M.Tech in Computer Science or Equivalent'],
    eligibleBranches: ['Computer Science', 'Information Technology', 'Electronics'],
    minCGPA: 7.5,
    maxBacklogs: 0,
    minExperience: 2,
    maxExperience: 5,
    salary: { min: 12, max: 18, currency: 'INR', period: 'LPA', isNegotiable: true },
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    workMode: 'Hybrid',
    jobType: 'Full-time',
    openingDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    closingDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    expectedJoiningDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
    status: 'Active',
    applicantsCount: 4,
  },
  {
    title: 'Associate Software Engineer (Campus Graduate)',
    company: 'NovaTech Solutions',
    department: 'Emerging Talent Program',
    description: 'An outstanding entry-level software engineering opportunity designed for ambitious graduates. You will rotate across full-stack web, algorithmic data processing, and cloud systems while receiving structured mentorship.',
    responsibilities: [
      'Write clean, maintainable code following team standards and linting rules',
      'Participate in daily agile standups and sprint planning sessions',
      'Solve engineering tasks across React frontend and Node backend repositories',
    ],
    requiredSkills: ['JavaScript', 'Python', 'Data Structures', 'Algorithms', 'SQL', 'Git'],
    preferredSkills: ['React', 'Node.js', 'C++', 'HTML', 'CSS'],
    qualifications: ['Final year student or recent graduate in B.Tech / B.E / MCA', 'Consistent academic record'],
    eligibleBranches: ['Computer Science', 'Information Technology', 'Electronics & Communication', 'Electrical'],
    minCGPA: 6.0,
    maxBacklogs: 2,
    minExperience: 0,
    maxExperience: 1,
    salary: { min: 6, max: 9, currency: 'INR', period: 'LPA', isNegotiable: false },
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    workMode: 'Onsite',
    jobType: 'Full-time',
    openingDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    closingDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
    expectedJoiningDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    status: 'Active',
    applicantsCount: 19,
  },
  {
    title: 'AI / ML Engineer (Python & NLP)',
    company: 'Intelligence Vector Labs',
    department: 'Applied AI Research',
    description: 'Build production-ready generative AI pipelines, resume parsing models, and semantic job matching algorithms using state-of-the-art transformer architectures.',
    responsibilities: [
      'Design and deploy semantic embedding pipelines for job-candidate matching',
      'Integrate Large Language Model APIs with structured validation layers',
      'Evaluate model accuracy and reduce hallucination through RAG frameworks',
    ],
    requiredSkills: ['Python', 'Machine Learning', 'AI', 'NLP', 'REST API', 'Git'],
    preferredSkills: ['Docker', 'FastAPI', 'PyTorch', 'Vector Databases', 'AWS'],
    qualifications: ['Degree in Computer Science, Data Science, or Artificial Intelligence'],
    eligibleBranches: ['Computer Science', 'Information Technology', 'Data Science', 'Artificial Intelligence'],
    minCGPA: 7.5,
    maxBacklogs: 0,
    minExperience: 1,
    maxExperience: 4,
    salary: { min: 16, max: 26, currency: 'INR', period: 'LPA', isNegotiable: true },
    location: { city: 'Pune', state: 'Maharashtra', country: 'India' },
    workMode: 'Remote',
    jobType: 'Full-time',
    openingDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    closingDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    expectedJoiningDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    status: 'Active',
    applicantsCount: 8,
  },
];

async function seedInitialJobs() {
  try {
    const jobCount = await Job.countDocuments();
    if (jobCount > 0) return; // already seeded

    // Ensure a default recruiter exists to own seeded jobs
    let recruiter = await User.findOne({ email: 'recruiter@talentflow.ai' });
    if (!recruiter) {
      recruiter = await User.create({
        fullName: 'Talent Acquisition Team',
        email: 'recruiter@talentflow.ai',
        password: 'Password123',
        roles: ['recruiter'],
        activeRole: 'recruiter',
        recruiterProfile: {
          companyName: 'TechFlow Innovations',
          designation: 'Head of Talent',
        },
      });
    }

    // Ensure default organization exists
    let org = await Organization.findOne({ owner: recruiter._id });
    if (!org) {
      org = await Organization.create({
        name: 'TechFlow Innovations',
        owner: recruiter._id,
        industry: 'Technology',
        size: '51-200',
        website: 'https://techflow.example.com',
        location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
        members: [{ user: recruiter._id, role: 'owner' }],
      });
      recruiter.organization = org._id;
      if (recruiter.recruiterProfile) {
        recruiter.recruiterProfile.organization = org._id;
      }
      await recruiter.save();
    }

    // Seed jobs with recruiter & organization reference
    const jobsWithRecruiter = SEED_JOBS.map((j) => ({
      ...j,
      recruiter: recruiter._id,
      organization: org._id,
    }));

    await Job.insertMany(jobsWithRecruiter);
    console.log(`✅ Seeded ${jobsWithRecruiter.length} genuine active jobs into MongoDB`);
  } catch (err) {
    console.error('Error seeding initial jobs:', err.message);
  }
}

module.exports = { seedInitialJobs };
