import React, { useState } from 'react';
import { asset } from '../lib/asset';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { useLike } from '../lib/useLike';
import { timeAgo } from '../lib/format';
import { LikeIcon } from './icons';
import CommentForm from './CommentForm';
import LikersModal from './LikersModal';

const AVATAR = asset('/assets/images/txt_img.png');

export default function Comment({ comment, postId, currentUser, onCountChange, onRemove, isReply = false, onReplyClick }) {
    const { liked, count, toggle } = useLike(comment.liked_by_me, comment.likes_count, `/comments/${comment.id}/like`);
    const [replies, setReplies] = useState(comment.replies || []);
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [showLikers, setShowLikers] = useState(false);

    const submitReply = async () => {
        if (!replyText.trim() || submitting) return;
        setSubmitting(true);
        try {
            const { data } = await api.post(`/posts/${postId}/comments`, { body: replyText, parent_id: comment.id });
            setReplies((r) => [...r, data.data]);
            setReplyText('');
            setShowReplyForm(false);
            onCountChange?.(1);
        } finally {
            setSubmitting(false);
        }
    };

    const removeReply = (id) => {
        setReplies((r) => r.filter((x) => x.id !== id));
        onCountChange?.(-1);
    };

    const deleteSelf = async () => {
        await api.delete(`/comments/${comment.id}`);
        onRemove?.(comment.id);
        if (!isReply) onCountChange?.(-(1 + replies.length));
    };

    const handleReplyClick = () => {
        if (onReplyClick) onReplyClick(); // reply node -> open the parent's composer
        else setShowReplyForm((s) => !s);
    };

    return (
        <div className="_comment_main" style={{ marginBottom: 44 }}>
            <div className="_comment_image">
                <Link to="#" className="_comment_image_link">
                    <img src={comment.author?.avatar_url || AVATAR} alt="" className="_comment_img1" />
                </Link>
            </div>
            <div className="_comment_area">
                <div className="_comment_details">
                    <div className="_comment_details_top">
                        <div className="_comment_name">
                            <Link to="#">
                                <h4 className="_comment_name_title">{comment.author?.name}</h4>
                            </Link>
                        </div>
                    </div>
                    <div className="_comment_status">
                        <p className="_comment_status_text">
                            <span>{comment.body}</span>
                        </p>
                    </div>

                    {count > 0 && (
                        <div className="_total_reactions" style={{ cursor: 'pointer' }} onClick={() => setShowLikers(true)}>
                            <div className="_total_react">
                                <span className="_reaction_like">
                                    <LikeIcon active size={16} />
                                </span>
                            </div>
                            <span className="_total">{count}</span>
                        </div>
                    )}

                    <div className="_comment_reply">
                        <div className="_comment_reply_num" style={{ whiteSpace: 'nowrap' }}>
                            <ul className="_comment_reply_list">
                                <li onClick={toggle} style={{ cursor: 'pointer' }}>
                                    <span style={{ color: liked ? '#1890ff' : undefined, fontWeight: liked ? 600 : undefined }}>
                                        {liked ? 'Liked' : 'Like'}.
                                    </span>
                                </li>
                                <li onClick={handleReplyClick} style={{ cursor: 'pointer' }}>
                                    <span>Reply.</span>
                                </li>
                                {comment.is_owner && (
                                    <li onClick={deleteSelf} style={{ cursor: 'pointer' }}>
                                        <span>Delete.</span>
                                    </li>
                                )}
                                <li>
                                    <span className="_time_link">.{timeAgo(comment.created_at)}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {!isReply && (replies.length > 0 || showReplyForm) && (
                    // Pushed down so the absolute Like/Reply row doesn't overlap.
                    <div style={{ marginTop: 30 }}>
                        {replies.map((reply) => (
                            <Comment
                                key={reply.id}
                                comment={reply}
                                postId={postId}
                                currentUser={currentUser}
                                isReply
                                onRemove={removeReply}
                                onReplyClick={() => setShowReplyForm(true)}
                            />
                        ))}

                        {showReplyForm && (
                            <CommentForm
                                avatar={currentUser?.avatar_url}
                                value={replyText}
                                onChange={setReplyText}
                                onSubmit={submitReply}
                                placeholder={`Reply to ${comment.author?.name}…`}
                                disabled={submitting}
                            />
                        )}
                    </div>
                )}
            </div>

            {showLikers && <LikersModal endpoint={`/comments/${comment.id}/likers`} onClose={() => setShowLikers(false)} />}
        </div>
    );
}
