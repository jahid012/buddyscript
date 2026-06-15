import React, { useState } from 'react';
import { asset } from '../lib/asset';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { useFeedStore } from '../store/feedStore';
import { useAuthStore } from '../store/authStore';
import { timeAgo } from '../lib/format';
import { LikeIcon, CommentIcon } from './icons';
import Comment from './Comment';
import CommentForm from './CommentForm';
import LikersModal from './LikersModal';

const AVATAR = asset('/assets/images/post_img.png');

export default function PostCard({ post }) {
    const me = useAuthStore((s) => s.user);
    const toggleLike = useFeedStore((s) => s.toggleLike);
    const deletePost = useFeedStore((s) => s.deletePost);
    const bumpCommentCount = useFeedStore((s) => s.bumpCommentCount);

    const [menuOpen, setMenuOpen] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [loaded, setLoaded] = useState(false);
    const [loadingComments, setLoadingComments] = useState(false);
    const [newComment, setNewComment] = useState('');
    const [posting, setPosting] = useState(false);
    const [showLikers, setShowLikers] = useState(false);

    const loadComments = async (reset = false) => {
        setLoadingComments(true);
        try {
            const { data } = await api.get(`/posts/${post.id}/comments`, { params: { cursor: reset ? null : cursor } });
            setComments((c) => (reset ? data.data : [...c, ...data.data]));
            setCursor(data.meta?.next_cursor ?? null);
            setLoaded(true);
        } finally {
            setLoadingComments(false);
        }
    };

    const openComments = () => {
        setShowComments((s) => !s);
        if (!loaded) loadComments(true);
    };

    const addComment = async () => {
        if (!newComment.trim() || posting) return;
        setPosting(true);
        try {
            const { data } = await api.post(`/posts/${post.id}/comments`, { body: newComment });
            setComments((c) => [data.data, ...c]); // newest first
            setNewComment('');
            bumpCommentCount(post.id, 1);
            setShowComments(true);
            setLoaded(true);
        } finally {
            setPosting(false);
        }
    };

    const removeComment = (id) => setComments((c) => c.filter((x) => x.id !== id));

    const onDeletePost = async () => {
        setMenuOpen(false);
        if (window.confirm('Delete this post?')) await deletePost(post.id);
    };

    return (
        <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
            <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
                <div className="_feed_inner_timeline_post_top">
                    <div className="_feed_inner_timeline_post_box">
                        <div className="_feed_inner_timeline_post_box_image">
                            <img src={post.author?.avatar_url || AVATAR} alt="" className="_post_img" />
                        </div>
                        <div className="_feed_inner_timeline_post_box_txt">
                            <h4 className="_feed_inner_timeline_post_box_title">{post.author?.name}</h4>
                            <p className="_feed_inner_timeline_post_box_para">
                                {timeAgo(post.created_at)} . <Link to="#">{post.visibility === 'private' ? 'Private' : 'Public'}</Link>
                            </p>
                        </div>
                    </div>

                    {post.is_owner && (
                        <div className="_feed_inner_timeline_post_box_dropdown">
                            <div className="_feed_timeline_post_dropdown">
                                <button type="button" className="_feed_timeline_post_dropdown_link" onClick={() => setMenuOpen((o) => !o)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="4" height="17" fill="none" viewBox="0 0 4 17">
                                        <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                                        <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                                        <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
                                    </svg>
                                </button>
                            </div>
                            <div className="_feed_timeline_dropdown _timeline_dropdown" style={{ display: menuOpen ? 'block' : 'none' }}>
                                <ul className="_feed_timeline_dropdown_list">
                                    <li className="_feed_timeline_dropdown_item">
                                        <Link to="#" className="_feed_timeline_dropdown_link" onClick={(e) => { e.preventDefault(); onDeletePost(); }}>
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 18 18">
                                                    <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5zM7.5 8.25v4.5M10.5 8.25v4.5" />
                                                </svg>
                                            </span>
                                            Delete Post
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>

                {post.body && <h4 className="_feed_inner_timeline_post_title" style={{ fontWeight: 400, whiteSpace: 'pre-wrap' }}>{post.body}</h4>}

                {post.image_url && (
                    <div className="_feed_inner_timeline_image">
                        <img src={post.image_url} alt="" className="_time_img" />
                    </div>
                )}
            </div>

            <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
                <div
                    className="_feed_inner_timeline_total_reacts_image"
                    style={{ cursor: post.likes_count > 0 ? 'pointer' : 'default' }}
                    onClick={() => post.likes_count > 0 && setShowLikers(true)}
                >
                    <span className="_reaction_like" style={{ marginRight: 6 }}>
                        <LikeIcon active size={18} />
                    </span>
                    <p className="_feed_inner_timeline_total_reacts_para">{post.likes_count}</p>
                </div>
                <div className="_feed_inner_timeline_total_reacts_txt">
                    <p className="_feed_inner_timeline_total_reacts_para1">
                        <Link to="#" onClick={(e) => { e.preventDefault(); openComments(); }}>
                            <span>{post.comments_count}</span> Comment
                        </Link>
                    </p>
                </div>
            </div>

            <div className="_feed_inner_timeline_reaction">
                <button
                    type="button"
                    className={`_feed_inner_timeline_reaction_emoji _feed_reaction ${post.liked_by_me ? '_feed_reaction_active' : ''}`}
                    onClick={() => toggleLike(post.id)}
                >
                    <span className="_feed_inner_timeline_reaction_link">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: post.liked_by_me ? '#1890ff' : undefined }}>
                            <LikeIcon active={post.liked_by_me} size={19} />
                            {post.liked_by_me ? 'Liked' : 'Like'}
                        </span>
                    </span>
                </button>
                <button type="button" className="_feed_inner_timeline_reaction_comment _feed_reaction" onClick={openComments}>
                    <span className="_feed_inner_timeline_reaction_link">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <CommentIcon />
                            Comment
                        </span>
                    </span>
                </button>
            </div>

            {showComments && (
                <div className="_feed_inner_timeline_cooment_area">
                    <CommentForm
                        avatar={me?.avatar_url}
                        value={newComment}
                        onChange={setNewComment}
                        onSubmit={addComment}
                        placeholder="Write a comment"
                        disabled={posting}
                    />

                    <div className="_timline_comment_main">
                        {loadingComments && comments.length === 0 && <p className="_padd_l24">Loading comments…</p>}

                        {comments.map((c) => (
                            <Comment
                                key={c.id}
                                comment={c}
                                postId={post.id}
                                currentUser={me}
                                onCountChange={(delta) => bumpCommentCount(post.id, delta)}
                                onRemove={removeComment}
                            />
                        ))}

                        {cursor && (
                            <div className="_previous_comment">
                                <button type="button" className="_previous_comment_txt" onClick={() => loadComments(false)} disabled={loadingComments}>
                                    {loadingComments ? 'Loading…' : 'View previous comments'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {showLikers && <LikersModal endpoint={`/posts/${post.id}/likers`} onClose={() => setShowLikers(false)} />}
        </div>
    );
}
