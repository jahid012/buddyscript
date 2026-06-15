import React, { useEffect, useState } from 'react';
import { asset } from '../lib/asset';
import api from '../lib/axios';

const FALLBACK_AVATAR = asset('/assets/images/comment_img.png');

export default function LikersModal({ endpoint, onClose }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        api.get(endpoint)
            .then(({ data }) => active && setUsers(data.data))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [endpoint]);

    return (
        <div
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="_b_radious6"
                style={{ background: '#fff', width: 360, maxWidth: '90vw', maxHeight: '70vh', overflowY: 'auto', padding: 20 }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h4 style={{ margin: 0 }}>Liked by</h4>
                    <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', fontSize: 22, cursor: 'pointer' }}>
                        ×
                    </button>
                </div>

                {loading && <p>Loading…</p>}
                {!loading && users.length === 0 && <p>No likes yet.</p>}

                {users.map((u) => (
                    <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
                        <img src={u.avatar_url || FALLBACK_AVATAR} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                        <span style={{ fontWeight: 500 }}>{u.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
