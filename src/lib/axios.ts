import axios from 'axios';

const api = axios.create({
    baseURL: 'https://dummyjson.com',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken');
            if(token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if(axios.isCancel(error)) {
            return Promise.reject(error);
        }

        if(error.response?.status === 401 && typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            window.location.href = '/login';
        }

        const cleanMessage = 
        error.response?.data?.message || error.message || 'Something went wrong, try again!';

        return Promise.reject(new Error(cleanMessage));
    }
);

export default api;