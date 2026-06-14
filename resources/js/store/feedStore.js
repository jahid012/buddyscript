import { create } from 'zustand';
import api from '../lib/axios';

/**
 * Feed state: the post list plus cursor-based pagination. Comment threads are
 * owned by each PostCard locally; the store only tracks each post's aggregate
 * counts and like state so the list stays light.
 */
export const useFeedStore = create((set, get) => ({
    posts: [],
    nextCursor: null,
    loading: false,
    loadingMore: false,
    error: null,

    async fetchPosts({ reset = false } = {}) {
        if (reset) {
            set({ loading: true, error: null, posts: [], nextCursor: null });
        } else {
            if (!get().nextCursor || get().loadingMore) return;
            set({ loadingMore: true });
        }

        try {
            const cursor = reset ? null : get().nextCursor;
            const { data } = await api.get('/posts', { params: { cursor } });
            set((s) => ({
                posts: reset ? data.data : [...s.posts, ...data.data],
                nextCursor: data.meta?.next_cursor ?? null,
                loading: false,
                loadingMore: false,
            }));
        } catch (e) {
            set({ loading: false, loadingMore: false, error: 'Failed to load feed.' });
        }
    },

    async createPost(formData) {
        const { data } = await api.post('/posts', formData);
        set((s) => ({ posts: [data.data, ...s.posts] }));
        return data.data;
    },

    async deletePost(id) {
        await api.delete(`/posts/${id}`);
        set((s) => ({ posts: s.posts.filter((p) => p.id !== id) }));
    },

    async toggleLike(id) {
        // Optimistic flip; reconcile with the server's authoritative count.
        set((s) => ({
            posts: s.posts.map((p) =>
                p.id === id
                    ? { ...p, liked_by_me: !p.liked_by_me, likes_count: p.likes_count + (p.liked_by_me ? -1 : 1) }
                    : p
            ),
        }));
        try {
            const { data } = await api.post(`/posts/${id}/like`);
            set((s) => ({
                posts: s.posts.map((p) =>
                    p.id === id ? { ...p, liked_by_me: data.liked, likes_count: data.likes_count } : p
                ),
            }));
        } catch {
            // Roll back on failure.
            set((s) => ({
                posts: s.posts.map((p) =>
                    p.id === id
                        ? { ...p, liked_by_me: !p.liked_by_me, likes_count: p.likes_count + (p.liked_by_me ? -1 : 1) }
                        : p
                ),
            }));
        }
    },

    bumpCommentCount(id, delta) {
        set((s) => ({
            posts: s.posts.map((p) =>
                p.id === id ? { ...p, comments_count: Math.max(0, p.comments_count + delta) } : p
            ),
        }));
    },
}));
