import api from './axios';

export const listCourses = () => api.get('/courses').then((r) => r.data);
export const getPublicCourses = () => api.get('/courses/public').then((r) => r.data);
export const getCourse = (id) => api.get(`/courses/${id}`).then((r) => r.data);
export const createCourse = (payload) => api.post('/courses', payload).then((r) => r.data);
export const updateCourse = (id, payload) => api.put(`/courses/${id}`, payload).then((r) => r.data);
export const deleteCourse = (id) => api.delete(`/courses/${id}`).then((r) => r.data);
export const enrollInCourse = (id) => api.post(`/courses/${id}/enroll`).then((r) => r.data);
export const getCourseStudents = (id) => api.get(`/courses/${id}/students`).then((r) => r.data);
