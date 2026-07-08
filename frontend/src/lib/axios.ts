import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// 1. REQUEST INTERCEPTOR: Otomatis menyisipkan Token sebelum request dikirim
api.interceptors.request.use((config) => {
    // Karena Next.js memiliki SSR, kita pastikan pengecekan ini hanya berjalan di sisi Client (Browser)
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// 2. RESPONSE INTERCEPTOR: Menangkap error dari backend
api.interceptors.response.use((response) => {
    return response;
}, (error) => {
    // Cek apakah request yang error ini mengarah ke rute autentikasi
    const isAuthRoute = error.config?.url?.includes('/api/auth/');

    // Jika 401 dan BUKAN dari proses login, baru kita proses logout paksa
    if (error.response?.status === 401 && !isAuthRoute) {
        // Hapus console.error agar Next.js tidak memunculkan layar hitam
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
    }
    
    return Promise.reject(error);
});

export default api;