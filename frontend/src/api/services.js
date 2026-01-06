import api from './axios';

export const authService = {
    login: (username, password) => {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        return api.post('/auth/login', formData);
    },
    register: (userData) => api.post('/auth/register', userData),
    getCurrentUser: () => api.get('/auth/me'), // Assuming this exists or we use token
};

export const bookingService = {
    getAll: (skip = 0, limit = 100) => api.get(`/bookings/?skip=${skip}&limit=${limit}`),
    create: (bookingData) => api.post('/bookings/', bookingData),
    update: (id, bookingData) => api.put(`/bookings/${id}`, bookingData),
    delete: (id) => api.delete(`/bookings/${id}`),
};

export const notificationService = {
    getAll: (skip = 0, limit = 50) => api.get(`/notifications/?skip=${skip}&limit=${limit}`),
    markAsRead: (id) => api.put(`/notifications/${id}/read`),
    markAllAsRead: () => api.put(`/notifications/read-all`),
};

export const userService = {
    getAll: (skip = 0, limit = 100) => api.get(`/users/?skip=${skip}&limit=${limit}`),
    get: (id) => api.get(`/users/${id}`),
    update: (id, userData) => api.put(`/users/${id}`, userData),
};

export const dashboardService = {
    // Determine what stats we need. For now, we might compute them from bookings/users on frontend 
    // or add a dedicated /stats endpoint later. 
    // For this task, we will fetch bookings and users to populate dashboard.
};
