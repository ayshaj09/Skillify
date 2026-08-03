import api from './axios';

export const getMyCourses = () => api.get('/progress/my-courses').then((r) => r.data);
export const getCourseProgress = (courseId) =>
  api.get(`/progress/${courseId}`).then((r) => r.data);
export const completeLesson = (courseId, lessonId) =>
  api.post(`/progress/${courseId}/complete-lesson`, { lessonId }).then((r) => r.data);
export const submitQuiz = (courseId, lessonId, answers) =>
  api.post(`/progress/${courseId}/lessons/${lessonId}/quiz`, { answers }).then((r) => r.data);
