import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const internshipAPI = {
  // Get all internships
  getInternships: async (filters = {}) => {
    const response = await api.get('/internships', { params: filters });
    return response.data;
  },

  // Get internship by ID
  getInternship: async (id) => {
    const response = await api.get(`/internships/${id}`);
    return response.data;
  },

  // Upload resume and get analysis
  uploadResume: async (formData) => {
    const response = await api.post('/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Get recommendations based on profile
  getRecommendations: async (profile) => {
    const response = await api.post('/recommend', profile);
    return response.data;
  },

  // Apply for internship
  applyForInternship: async (internshipId, applicantData) => {
    const response = await api.post(`/internships/${internshipId}/apply`, applicantData);
    return response.data;
  }
};

export default api;