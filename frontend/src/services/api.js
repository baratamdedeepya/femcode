import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Authentication
export const login = (credentials) => api.post('/auth/login', credentials);

// Blocks
export const getBlocks = () => api.get('/blocks');
export const createBlock = (data) => api.post('/blocks', data);
export const updateBlock = (id, data) => api.put(`/blocks/${id}`, data);
export const deleteBlock = (id) => api.delete(`/blocks/${id}`);

// Rooms
export const getRooms = () => api.get('/rooms');
export const getRoomsByBlock = (blockId) => api.get(`/rooms/block/${blockId}`);
export const createRoom = (data) => api.post('/rooms', data);
export const updateRoom = (id, data) => api.put(`/rooms/${id}`, data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`);

// Students
export const getStudents = () => api.get('/students');
export const createStudent = (data) => api.post('/students', data);
export const bulkCreateStudents = (students) => api.post('/students/bulk', { students });
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Exams
export const getExams = () => api.get('/exams');
export const createExam = (data) => api.post('/exams', data);
export const updateExam = (id, data) => api.put(`/exams/${id}`, data);
export const deleteExam = (id) => api.delete(`/exams/${id}`);

// Seating
export const generateSeating = (exam_id) => api.post('/seating/generate', { exam_id });
export const generateExamSeating = (data) => api.post('/exam-seating/generate', data);
export const getSeatingByExam = (examId) => api.get(`/seating/exam/${examId}`);
export const getStudentSeat = (rollNumber) => api.get(`/seating/student/${rollNumber}`);
export const clearSeating = (examId) => api.delete(`/seating/exam/${examId}`);

// Public
export const getPublicStats = () => api.get('/public/stats');

export default api;
