import api from './axios';

export const submitOnboarding = (payload) => api.put('/auth/onboarding', payload).then((r) => r.data);
