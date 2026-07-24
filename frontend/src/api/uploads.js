import api from './axios';

export const uploadLessonPdf = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/uploads/pdf', formData).then((r) => r.data);
};

export const uploadCourseThumbnail = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/uploads/thumbnail', formData).then((r) => r.data);
};
