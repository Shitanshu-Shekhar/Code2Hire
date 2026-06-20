const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Perform a fetch request to the backend with automatic auth headers.
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const url = `${API_URL}${endpoint}`;
  
  const config = {
    ...options,
    headers,
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      // Handle unauthorized session expired
      if (response.status === 401 && token) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Fetch Error:', error.message);
    throw error;
  }
};

export const api = {
  // Auth API
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  getProfile: () => apiRequest('/auth/profile'),
  updateProfile: (profileData) => apiRequest('/auth/profile', { method: 'PUT', body: profileData }),
  updatePassword: (passwords) => apiRequest('/auth/update-password', { method: 'PUT', body: passwords }),
  forgotPassword: (emailData) => apiRequest('/auth/forgot-password', { method: 'POST', body: emailData }),
  resetPassword: (token, passwordData) => apiRequest(`/auth/reset-password/${token}`, { method: 'PUT', body: passwordData }),
  getLeaderboard: () => apiRequest('/auth/leaderboard'),

  // Problems / Progress API
  getProblems: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/problems?${query}`);
  },
  getProgress: () => apiRequest('/problems/user/progress'),
  completeProblem: (problemId) => apiRequest('/problems/progress/complete', { method: 'POST', body: { problemId } }),
  undoProblem: (problemId) => apiRequest('/problems/progress/undo', { method: 'POST', body: { problemId } }),

  // Notes API
  getNotes: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/notes?${query}`);
  },
  createNote: (noteData) => apiRequest('/notes', { method: 'POST', body: noteData }),
  updateNote: (id, noteData) => apiRequest(`/notes/${id}`, { method: 'PUT', body: noteData }),
  deleteNote: (id) => apiRequest(`/notes/${id}`, { method: 'DELETE' }),

  // Contests API
  getContests: () => apiRequest('/contests'),
  createContest: (contestData) => apiRequest('/contests', { method: 'POST', body: contestData }),
  updateContest: (id, contestData) => apiRequest(`/contests/${id}`, { method: 'PUT', body: contestData }),
  deleteContest: (id) => apiRequest(`/contests/${id}`, { method: 'DELETE' }),

  // Integrations API
  getLeetCodeStats: (username) => apiRequest(`/integrations/leetcode/${username}`),
  getGitHubProfile: (username) => apiRequest(`/integrations/github/${username}`),
  askAi: (body) => apiRequest('/ai/chat', { method: 'POST', body }),

  // Resume Analyzer API
  getResumes: () => apiRequest('/resumes'),
  analyzeResume: (payload) => apiRequest('/resumes/analyze', { method: 'POST', body: payload }),
  deleteResume: (id) => apiRequest(`/resumes/${id}`, { method: 'DELETE' }),
};
