const mongoose = require('mongoose');

const ProblemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a problem title'],
    trim: true,
  },
  platform: {
    type: String,
    required: [true, 'Please add a platform (e.g., LeetCode, Codeforces)'],
    trim: true,
  },
  difficulty: {
    type: String,
    required: [true, 'Please add difficulty (Easy, Medium, Hard)'],
    enum: ['Easy', 'Medium', 'Hard'],
  },
  topic: {
    type: String,
    required: [true, 'Please add a topic (e.g., Arrays, DP)'],
    trim: true,
  },
  link: {
    type: String,
    required: [true, 'Please add a problem link'],
  },
  sheets: {
    type: [String],
    default: [], // Array containing sheets: 'striver', 'blind75', 'leetcode150'
  },
  companies: {
    type: [String],
    default: [], // Array containing company tags: 'Google', 'Microsoft', etc.
  },
});

module.exports = mongoose.model('Problem', ProblemSchema);
