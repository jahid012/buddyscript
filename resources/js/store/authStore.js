import { create } from 'zustand';
import api from '../lib/axios';

/**
 * Authentication state. `loading` is true until the initial `fetchUser`
 * resolves so protected routes can wait before deciding to redirect.
 */
export const useAuthStore = create((set) => ({
    user: null,
    loading: true,

    async fetchUser() {
        try {
            const { data } = await api.get('/user');
            set({ user: data.data, loading: false });
        } catch {
            set({ user: null, loading: false });
        }
    },

    async login(credentials) {
        const { data } = await api.post('/login', credentials);
        set({ user: data.data, loading: false });
        return data.data;
    },

    async register(payload) {
        const { data } = await api.post('/register', payload);
        set({ user: data.data, loading: false });
        return data.data;
    },

    async logout() {
        await api.post('/logout');
        set({ user: null });
    },
}));
