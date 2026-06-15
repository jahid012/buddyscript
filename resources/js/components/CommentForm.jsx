import React from 'react';
import { asset } from '../lib/asset';

const FALLBACK = asset('/assets/images/comment_img.png');

export default function CommentForm({ avatar, value, onChange, onSubmit, placeholder = 'Write a comment', disabled = false }) {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSubmit();
        }
    };

    return (
        <div className="_feed_inner_comment_box">
            <form
                className="_feed_inner_comment_box_form"
                onSubmit={(e) => {
                    e.preventDefault();
                    onSubmit();
                }}
            >
                <div className="_feed_inner_comment_box_content">
                    <div className="_feed_inner_comment_box_content_image">
                        <img src={avatar || FALLBACK} alt="" className="_comment_img" />
                    </div>
                    <div className="_feed_inner_comment_box_content_txt" style={{ width: '100%' }}>
                        <textarea
                            className="form-control _comment_textarea"
                            placeholder={placeholder}
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={disabled}
                            style={{ width: '100%' }}
                        />
                    </div>
                </div>
                <div className="_feed_inner_comment_box_icon">
                    <button type="submit" className="_feed_inner_comment_box_icon_btn" disabled={disabled} title="Send">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 14 13">
                            <path fill="#000" fillOpacity=".46" fillRule="evenodd" d="M6.37 7.879l2.438 3.955a.335.335 0 00.34.162c.068-.01.23-.05.289-.247l3.049-10.297a.348.348 0 00-.09-.35.341.341 0 00-.34-.088L1.75 4.03a.34.34 0 00-.247.289.343.343 0 00.16.347L5.666 7.17 9.2 3.597a.5.5 0 01.712.703L6.37 7.88z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </form>
        </div>
    );
}
