const Resume = require('../models/Resume');
const Problem = require('../models/Problem');
const Progress = require('../models/Progress');
const Contest = require('../models/Contest');
const User = require('../models/User');

// Helper keyword sets for offline target role analysis
const keywordSets = {
  'Java Developer': {
    required: ['java', 'spring boot', 'hibernate', 'microservices', 'rest api', 'sql', 'maven', 'jpa'],
    suggestedProjects: [
      'Banking Microservices API Gateway',
      'Inventory Management System with Spring Boot & Hibernate',
      'E-Commerce Backend using Spring Cloud & Spring Security'
    ],
    suggestedKeywords: ['Java', 'Spring Boot', 'REST APIs', 'Microservices', 'Hibernate', 'Spring Data JPA', 'MySQL', 'System Design', 'Multi-threading', 'OOPs'],
    certifications: ['Oracle Certified Professional: Java SE Developer', 'Spring Certified Professional', 'Udemy Java Microservices Mastery']
  },
  'MERN Stack Developer': {
    required: ['react', 'node', 'express', 'mongodb', 'redux', 'jwt', 'javascript', 'html', 'css'],
    suggestedProjects: [
      'Placement Preparation Portal with Streaks and AI Doubt Solvers',
      'AI-Powered ATS Resume Analyzer & Score Dashboard',
      'Real-time Collaborative Markdown Workspace with PDF Export'
    ],
    suggestedKeywords: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Redux Toolkit', 'JWT Authentication', 'RESTful API', 'Tailwind CSS', 'Docker', 'AWS S3'],
    certifications: ['Meta Front-End Developer Professional Certificate', 'MongoDB Certified Associate Developer', 'FreeCodeCamp Full Stack Developer Certification']
  },
  'Data Scientist': {
    required: ['python', 'pandas', 'numpy', 'scikit', 'machine learning', 'sql', 'statistics', 'matplotlib', 'jupyter'],
    suggestedProjects: [
      'Placement Success Prediction Model using Random Forests',
      'Customer Churn Analyzer & Recommender Engine',
      'Automated Resume Classification & Keyword Extractor'
    ],
    suggestedKeywords: ['Python', 'Pandas', 'NumPy', 'Scikit-Learn', 'Machine Learning', 'Data Visualization', 'SQL', 'A/B Testing', 'Statistics', 'TensorFlow', 'Deep Learning'],
    certifications: ['Google Data Analytics Professional Certificate', 'IBM Data Science Professional Certificate', 'Stanford Machine Learning Certification']
  },
  'Product Manager': {
    required: ['agile', 'scrum', 'roadmap', 'jira', 'analytics', 'product lifecycle', 'sql', 'wireframe'],
    suggestedProjects: [
      'Interactive Product Roadmap & Feature Backlog Tracker',
      'Competitive Feature Comparison Matrix Dashboard',
      'SaaS User Engagement Analytics Platform'
    ],
    suggestedKeywords: ['Product Management', 'Agile Methodologies', 'Scrum', 'Jira', 'Product Roadmaps', 'Market Research', 'A/B Testing', 'SQL', 'User Personas', 'Wireframing'],
    certifications: ['Product School Product Manager Certificate (PMC)', 'Scrum Alliance Certified Product Owner (CSPO)', 'Pragmatic Institute Certified PM']
  }
};

// Generates offline analysis feedback if Gemini key is missing
const runOfflineAnalysis = (fileName, fileSize, targetRole, text, profileStats) => {
  const normalizedText = (text || '').toLowerCase();
  const spec = keywordSets[targetRole] || keywordSets['MERN Stack Developer'];
  
  // 1. Identify missing skills
  const missingSkills = [];
  const foundKeywords = [];
  
  spec.required.forEach(kw => {
    if (normalizedText.includes(kw)) {
      foundKeywords.push(kw);
    } else {
      // Capitalize first letters for display
      const displayName = kw.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      missingSkills.push(displayName);
    }
  });

  // 2. Compute Segment Scores (Out of 100)
  // ATS Score bases on matching target skills
  const matchedPercent = spec.required.length > 0 ? (foundKeywords.length / spec.required.length) : 0;
  const atsScore = Math.min(100, Math.round(55 + matchedPercent * 35 + (fileSize % 10))); // baseline 55-100

  // Technical Skills score
  const skillsScore = Math.min(100, Math.round(50 + matchedPercent * 40 + Math.min(10, profileStats.solvedCount / 5)));

  // Project Score
  const hasProjectsSection = normalizedText.includes('project') || normalizedText.includes('work') || normalizedText.includes('experience');
  const projectScore = hasProjectsSection ? Math.min(100, Math.round(65 + (foundKeywords.length * 3))) : Math.round(30 + (fileSize % 20));

  // Resume Completeness
  let completenessScore = 30;
  if (normalizedText.includes('education')) completenessScore += 15;
  if (normalizedText.includes('experience') || normalizedText.includes('work')) completenessScore += 15;
  if (normalizedText.includes('skills')) completenessScore += 15;
  if (normalizedText.includes('project')) completenessScore += 15;
  if (normalizedText.includes('email') || normalizedText.includes('phone') || normalizedText.includes('contact')) completenessScore += 10;
  completenessScore = Math.min(100, completenessScore);

  // 3. Compute Placement Readiness Score (Dynamic weight: 50% Resume, 30% DSA Solves, 10% Streaks, 10% Contests/Profile)
  const solvedWeight = Math.min(30, (profileStats.solvedCount / 300) * 30); // Max 30 points for 300 solved
  const streakWeight = Math.min(10, (profileStats.streak / 30) * 10); // Max 10 points for 30-day streak
  const contestWeight = Math.min(5, (profileStats.contestCount * 2.5)); // Max 5 points for contests
  const linksWeight = (profileStats.hasGithub ? 2.5 : 0) + (profileStats.hasLinkedin ? 2.5 : 0); // Max 5 points
  
  const resumeAvg = (atsScore + skillsScore + projectScore + completenessScore) / 4;
  const resumeWeight = (resumeAvg / 100) * 50; // Max 50 points

  const readinessScore = Math.min(100, Math.round(resumeWeight + solvedWeight + streakWeight + contestWeight + linksWeight));

  // 4. Detect Weak Sections
  const weakSections = [];
  if (!normalizedText.includes('achieve') && !normalizedText.includes('award')) {
    weakSections.push({
      section: 'Achievements',
      issue: 'No professional or academic achievements listed.',
      suggestion: 'Add an Achievements section detailing coding competition rankings, hackathons, or academic top spots.'
    });
  }
  if (!normalizedText.includes('project')) {
    weakSections.push({
      section: 'Projects Section',
      issue: 'No development projects listed.',
      suggestion: 'Create a Projects section. Build 2-3 full-stack projects to showcase implementation capability.'
    });
  } else if (normalizedText.split('project').length < 3) {
    weakSections.push({
      section: 'Projects Section Description',
      issue: 'Project descriptions seem short or sparse.',
      suggestion: 'Expand project items using the STAR method (Situation, Task, Action, Result) with numbers (e.g. "improved load time by 30%").'
    });
  }
  if (missingSkills.length > 3) {
    weakSections.push({
      section: 'Skills & Keywords Section',
      issue: 'Crucial industry-standard tools are missing from the skills block.',
      suggestion: `Append core keywords such as ${missingSkills.slice(0, 3).join(', ')} to pass basic ATS parsers.`
    });
  }
  if (!normalizedText.includes('summary') && !normalizedText.includes('objective')) {
    weakSections.push({
      section: 'Profile Summary',
      issue: 'Missing professional introduction statement.',
      suggestion: 'Draft a short 3-line elevator summary introducing your career goals, coding metrics, and active developer interest.'
    });
  }

  // 5. Structure Recommendations
  const strengths = [];
  const weaknesses = [];
  
  if (atsScore >= 75) strengths.push('Good keyword density matching target software roles.');
  else weaknesses.push('Low keyword frequency matching target developer roles.');

  if (completenessScore >= 80) strengths.push('Excellent page structure including Education, Skills, and Projects sections.');
  else weaknesses.push('Incomplete layout. Ensure all main headings (Education, Experience, Projects, Skills) are present.');

  if (profileStats.solvedCount >= 100) strengths.push(`Strong placement DSA backing with ${profileStats.solvedCount} solved sheets.`);
  else weaknesses.push('DSA preparation solving counts are currently low. Solve more sheets to pass pre-screen code tests.');

  // Recommended learning paths
  const learningPath = [
    `Daily solve target: complete 2 ${targetRole.includes('Java') ? 'Arrays/LL' : 'MERN'} problems on Code2Hire.`,
    'Participate in at least 1 mock interview or contest calendar round weekly.',
    'Enroll in a certified professional learning track.'
  ];

  return {
    atsScore,
    skillsScore,
    projectScore,
    completenessScore,
    readinessScore,
    missingSkills: missingSkills.slice(0, 6),
    weakSections: weakSections.slice(0, 3),
    suggestedProjects: spec.suggestedProjects,
    suggestedKeywords: spec.suggestedKeywords,
    improvementReport: {
      strengths,
      weaknesses: weaknesses.length > 0 ? weaknesses : ['None identified.'],
      certifications: spec.certifications,
      learningPath
    },
    recommendations: {
      summary: `Motivated and results-oriented Software Engineer student specializing in ${targetRole}. Proven analytical capabilities with over ${profileStats.solvedCount || 10} DSA problems solved. Eager to contribute scalable system implementations to high-performing product teams.`,
      projectDescriptions: [
        'Designed and deployed a highly responsive, secure full-stack web application leveraging glassmorphic CSS interfaces.',
        'Engineered Express REST routes and leveraged Mongoose queries, integrating mock in-memory fallbacks to maintain 100% server uptime.',
        'Implemented client-side PDF document generation and loaded dynamic Recharts analysis visualizations to analyze data logs.'
      ],
      achievements: [
        `Maintained a consecutive preparation solve streak of ${profileStats.streak || 1} days on the Code2Hire platform.`,
        'Successfully completed placement roadmap milestones, qualifying for top-tier product developer rounds.'
      ],
      verbs: ['Engineered', 'Optimized', 'Architected', 'Spearheaded', 'Implemented', 'Deployed', 'Refactored'],
      formatting: [
        'Avoid multi-column resume tables as ATS spiders parse layout structures horizontally.',
        'Utilize simple round bullet points instead of non-standard symbols.',
        'Save and upload your final document strictly in PDF format.'
      ]
    }
  };
};

// @desc    Get user resume analysis history
// @route   GET /api/resumes
// @access  Private
exports.getResumes = async (req, res) => {
  try {
    let history = [];
    if (global.MOCK_MODE) {
      history = global.mockDb.resumes.filter(r => r.userId === req.user.id);
    } else {
      history = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      count: history.length,
      resumes: history
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a resume record from history
// @route   DELETE /api/resumes/:id
// @access  Private
exports.deleteResume = async (req, res) => {
  const { id } = req.params;
  try {
    if (global.MOCK_MODE) {
      const exists = global.mockDb.resumes.find(r => r._id === id);
      if (!exists) {
        return res.status(404).json({ success: false, message: 'Resume analysis record not found' });
      }
      if (exists.userId !== req.user.id) {
        return res.status(401).json({ success: false, message: 'Unauthorized action' });
      }
      global.mockDb.resumes = global.mockDb.resumes.filter(r => r._id !== id);
      return res.status(200).json({
        success: true,
        message: 'Resume record deleted from history'
      });
    }

    const record = await Resume.findById(id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Resume record not found' });
    }
    if (record.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Unauthorized action' });
    }

    await record.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Resume record deleted from history'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Analyze uploaded resume details
// @route   POST /api/resumes/analyze
// @access  Private
exports.analyzeResume = async (req, res) => {
  const { fileName, fileSize, targetRole, text } = req.body;
  const userId = req.user.id;

  if (!fileName || !targetRole) {
    return res.status(400).json({ success: false, message: 'Please provide fileName and targetRole' });
  }

  // 1. Gather active user platform stats
  let profileStats = {
    solvedCount: 0,
    streak: 0,
    contestCount: 0,
    hasGithub: false,
    hasLinkedin: false,
    hasLeetCode: false
  };

  try {
    if (global.MOCK_MODE) {
      const user = global.mockDb.users.find(u => u._id === userId);
      const solves = global.mockDb.progress.filter(p => p.userId === userId).length;
      const contests = global.mockDb.contests.filter(c => c.userId === userId).length;
      if (user) {
        profileStats = {
          solvedCount: solves,
          streak: user.streak || 0,
          contestCount: contests,
          hasGithub: !!user.github,
          hasLinkedin: !!user.linkedin,
          hasLeetCode: !!user.leetcodeUsername
        };
      }
    } else {
      const user = await User.findById(userId);
      const solves = await Progress.countDocuments({ userId });
      const contests = await Contest.countDocuments({ userId });
      if (user) {
        profileStats = {
          solvedCount: solves,
          streak: user.streak || 0,
          contestCount: contests,
          hasGithub: !!user.github,
          hasLinkedin: !!user.linkedin,
          hasLeetCode: !!user.leetcodeUsername
        };
      }
    }
  } catch (err) {
    console.error('Failed to query user stats for resume readiness:', err.message);
  }

  // 2. Query Gemini or fall back to local rule-based analysis
  const apiKey = process.env.GEMINI_API_KEY;
  let analysis = {};

  if (!apiKey || apiKey.trim() === '') {
    // Run offline builder
    analysis = runOfflineAnalysis(fileName, fileSize || 15000, targetRole, text, profileStats);
  } else {
    // Call Google Gemini Pro API
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const promptContext = `
        You are an expert ATS (Applicant Tracking System) recruiter and technical resume critic.
        Analyze the student's resume text and their Code2Hire profile statistics:
        Target Role: "${targetRole}"
        DSA Solved count: ${profileStats.solvedCount}
        Coding Streak: ${profileStats.streak}
        Contest schedules: ${profileStats.contestCount}
        Profile Completeness: GitHub (${profileStats.hasGithub}), LinkedIn (${profileStats.hasLinkedin}), LeetCode Username (${profileStats.hasLeetCode})
        
        Pasted Resume Text:
        """
        ${text || ''}
        """
        
        Format your reply EXACTLY as a single JSON block (do not wrap in markdown quotes \`\`\`json or add headers, just start with { and end with }):
        {
          "atsScore": <number 0-100>,
          "skillsScore": <number 0-100>,
          "projectScore": <number 0-100>,
          "completenessScore": <number 0-100>,
          "readinessScore": <number 0-100 (weighted based on resume quality + their actual solves, streak, profile completion stats)>,
          "missingSkills": [<string>, ...],
          "weakSections": [{"section": <string>, "issue": <string>, "suggestion": <string>}, ...],
          "suggestedProjects": [<string>, ...],
          "suggestedKeywords": [<string>, ...],
          "improvementReport": {
            "strengths": [<string>, ...],
            "weaknesses": [<string>, ...],
            "certifications": [<string>, ...],
            "learningPath": [<string>, ...]
          },
          "recommendations": {
            "summary": <string: rewritten summary introducing their skills and solvedCount>,
            "projectDescriptions": [<string: improved project description bullet>, ...],
            "achievements": [<string: achievement bullet introducing their preparation metrics>, ...],
            "verbs": [<string: action verbs>, ...],
            "formatting": [<string: formatting suggestions>, ...]
          }
        }
      `;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptContext }] }]
        }),
      });

      if (response.ok) {
        const responseData = await response.json();
        let rawText = responseData.candidates?.[0]?.content?.parts?.[0]?.text || '';
        
        // Clean markdown wrapper blocks if the model ignored our formatting constraint
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        analysis = JSON.parse(rawText);
      } else {
        throw new Error('Gemini API error during resume analysis');
      }
    } catch (apiError) {
      console.error('Gemini Resume analysis failed, falling back offline:', apiError.message);
      analysis = runOfflineAnalysis(fileName, fileSize || 15000, targetRole, text, profileStats);
    }
  }

  // 3. Save analysis to Database / Mock database
  const payload = {
    userId,
    fileName,
    fileSize: fileSize || 15000,
    targetRole,
    ...analysis
  };

  try {
    let savedRecord = {};
    if (global.MOCK_MODE) {
      savedRecord = {
        _id: `mock-resume-${Date.now()}`,
        ...payload,
        createdAt: new Date()
      };
      global.mockDb.resumes.push(savedRecord);
    } else {
      savedRecord = await Resume.create(payload);
    }

    res.status(201).json({
      success: true,
      message: 'Resume analyzed successfully!',
      resume: savedRecord
    });
  } catch (saveError) {
    res.status(500).json({ success: false, message: saveError.message });
  }
};
