import { useState } from 'react';
import api from './axios';

/**
 * like/unlike toggle.
 */
export function useLike(initialLiked, initialCount, endpoint) {
    const [liked, setLiked] = useState(Boolean(initialLiked));
    const [count, setCount] = useState(Number(initialCount) || 0);
    const [pending, setPending] = useState(false);

    const toggle = async () => {
        if (pending) return;
        setPending(true);

        const prevLiked = liked;
        const prevCount = count;
        setLiked(!prevLiked);
        setCount(prevCount + (prevLiked ? -1 : 1));

        try {
            const { data } = await api.post(endpoint);
            setLiked(data.liked);
            setCount(data.likes_count);
        } catch {
            setLiked(prevLiked); // roll back
            setCount(prevCount);
        } finally {
            setPending(false);
        }
    };

    return { liked, count, toggle };
}
