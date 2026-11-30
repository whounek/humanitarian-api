import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';

export const useAuthStore = create((set) => ({
    token: localStorage.getItem('jwt_token') || null,
    role: null,
    username: null,
    isAuthenticated: false,

    login: (token) => {
        localStorage.setItem('jwt_token', token);
        const decoded = jwtDecode(token);

        set({
            token,
            role: decoded.role || 'USER',
            username: decoded.sub,
            isAuthenticated: true
        });
    },

    logout: () => {
        localStorage.removeItem('jwt_token');
        set({
            token: null,
            role: null,
            username: null,
            isAuthenticated: false
        });
    },

    checkAuth: () => {
        const token = localStorage.getItem('jwt_token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                    localStorage.removeItem('jwt_token');
                    set({ token: null, role: null, username: null, isAuthenticated: false });
                } else {
                    set({
                        token,
                        role: decoded.role || 'USER',
                        username: decoded.sub,
                        isAuthenticated: true
                    });
                }
            } catch (error) {
                console.error("Ошибка чтения токена:", error);
                localStorage.removeItem('jwt_token');
            }
        }
    }
}));