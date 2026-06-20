const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: [true, 'Please add a file name'],
  },
  fileSize: {
    type: Number,
    required: true,
  },
  targetRole: {
    type: String,
    required: true,
    enum: ['Java Developer', 'MERN Stack Developer', 'Data Scientist', 'Product Manager'],
  },
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  skillsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  projectScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  completenessScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  readinessScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  missingSkills: {
    type: [String],
    default: [],
  },
  weakSections: [
    {
      section: { type: String, required: true },
      issue: { type: String, required: true },
      suggestion: { type: String, required: true },
    }
  ],
  suggestedProjects: {
    type: [String],
    default: [],
  },
  suggestedKeywords: {
    type: [String],
    default: [],
  },
  improvementReport: {
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
    learningPath: { type: [String], default: [] },
  },
  recommendations: {
    summary: { type: String, default: '' },
    projectDescriptions: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    verbs: { type: [String], default: [] },
    formatting: { type: [String], default: [] },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Resume', ResumeSchema);
