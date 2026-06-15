import React, { useRef, useState } from 'react';
import { asset } from '../lib/asset';
import { useAuthStore } from '../store/authStore';
import { useFeedStore } from '../store/feedStore';

const AVATAR = asset('/assets/images/txt_img.png');

export default function CreatePostBox() {
    const me = useAuthStore((s) => s.user);
    const createPost = useFeedStore((s) => s.createPost);

    const [body, setBody] = useState('');
    const [visibility, setVisibility] = useState('public');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const fileRef = useRef(null);

    const pickImage = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const clearImage = () => {
        setImage(null);
        setPreview(null);
        if (fileRef.current) fileRef.current.value = '';
    };

    const submit = async (e) => {
        e.preventDefault();
        if (!body.trim() && !image) {
            setError('Write something or attach an image to post.');
            return;
        }
        setError(null);
        setSubmitting(true);
        const fd = new FormData();
        fd.append('body', body);
        fd.append('visibility', visibility);
        if (image) fd.append('image', image);
        try {
            await createPost(fd);
            setBody('');
            setVisibility('public');
            clearImage();
        } catch (err) {
            setError(err.response?.data?.message ?? 'Could not create post.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="_feed_inner_text_area  _b_radious6 _padd_b24 _padd_t24 _padd_r24 _padd_l24 _mar_b16">
            <form onSubmit={submit}>
                <div className="_feed_inner_text_area_box">
                    <div className="_feed_inner_text_area_box_image">
                        <img src={me?.avatar_url || AVATAR} alt="Image" className="_txt_img" />
                    </div>
                    <div className="form-floating _feed_inner_text_area_box_form " style={{ width: '100%' }}>
                        <textarea
                            className="form-control _textarea"
                            placeholder="Leave a comment here"
                            id="createPostTextarea"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            style={{ width: '100%' }}
                        />
                        {!body && (
                            <label className="_feed_textarea_label" htmlFor="createPostTextarea">Write something ...
                                <svg xmlns="http://www.w3.org/2000/svg" width="23" height="24" fill="none" viewBox="0 0 23 24">
                                    <path fill="#666" d="M19.504 19.209c.332 0 .601.289.601.646 0 .326-.226.596-.52.64l-.081.005h-6.276c-.332 0-.602-.289-.602-.645 0-.327.227-.597.52-.64l.082-.006h6.276zM13.4 4.417c1.139-1.223 2.986-1.223 4.125 0l1.182 1.268c1.14 1.223 1.14 3.205 0 4.427L9.82 19.649a2.619 2.619 0 01-1.916.85h-3.64c-.337 0-.61-.298-.6-.66l.09-3.941a3.019 3.019 0 01.794-1.982l8.852-9.5zm-.688 2.562l-7.313 7.85a1.68 1.68 0 00-.441 1.101l-.077 3.278h3.023c.356 0 .698-.133.968-.376l.098-.096 7.35-7.887-3.608-3.87zm3.962-1.65a1.633 1.633 0 00-2.423 0l-.688.737 3.606 3.87.688-.737c.631-.678.666-1.755.105-2.477l-.105-.124-1.183-1.268z" />
                                </svg>
                            </label>
                        )}
                    </div>
                </div>

                {preview && (
                    <div style={{ marginTop: 12, position: 'relative', display: 'inline-block' }}>
                        <img src={preview} alt="preview" style={{ maxHeight: 240, borderRadius: 8 }} />
                        <button
                            type="button"
                            onClick={clearImage}
                            style={{ position: 'absolute', top: 6, right: 6, border: 'none', borderRadius: '50%', width: 26, height: 26, background: 'rgba(0,0,0,.6)', color: '#fff', cursor: 'pointer' }}
                        >
                            x
                        </button>
                    </div>
                )}

                {error && <p style={{ color: '#e74c3c', marginTop: 8 }}>{error}</p>}

                <div className="_feed_inner_text_area_bottom" style={{ marginTop: 16 }}>
                    <div className="_feed_inner_text_area_item">
                        <div className="_feed_inner_text_area_bottom_photo _feed_common">
                            <button type="button" className="_feed_inner_text_area_bottom_photo_link" onClick={() => fileRef.current?.click()}>
                                <span className="_feed_inner_text_area_bottom_photo_iamge _mar_img">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 20 20">
                                        <path fill="#666" d="M13.916 0c3.109 0 5.18 2.429 5.18 5.914v8.17c0 3.486-2.072 5.916-5.18 5.916H5.999C2.89 20 .827 17.572.827 14.085v-8.17C.827 2.43 2.897 0 6 0h7.917zm0 1.504H5.999c-2.321 0-3.799 1.735-3.799 4.41v8.17c0 2.68 1.472 4.412 3.799 4.412h7.917c2.328 0 3.807-1.734 3.807-4.411v-8.17c0-2.678-1.478-4.411-3.807-4.411zM6.831 4.64c1.265 0 2.292 1.125 2.292 2.51 0 1.386-1.027 2.511-2.292 2.511S4.54 8.537 4.54 7.152c0-1.386 1.026-2.51 2.291-2.51z" />
                                    </svg>
                                </span>
                                Photo
                            </button>
                            <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
                        </div>

                        <div className="_feed_common" style={{ display: 'flex', alignItems: 'center' }}>
                            <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className="form-control" style={{ height: 40, width: 'auto' }}>
                                <option value="public">Public</option>
                                <option value="private">Private</option>
                            </select>
                        </div>
                    </div>

                    <div className="_feed_inner_text_area_btn">
                        <button type="submit" className="_feed_inner_text_area_btn_link" disabled={submitting}>
                            <svg className="_mar_img" xmlns="http://www.w3.org/2000/svg" width="14" height="13" fill="none" viewBox="0 0 14 13">
                                <path fill="#fff" fillRule="evenodd" d="M6.37 7.879l2.438 3.955a.335.335 0 00.34.162c.068-.01.23-.05.289-.247l3.049-10.297a.348.348 0 00-.09-.35.341.341 0 00-.34-.088L1.75 4.03a.34.34 0 00-.247.289.343.343 0 00.16.347L5.666 7.17 9.2 3.597a.5.5 0 01.712.703L6.37 7.88z" clipRule="evenodd" />
                            </svg>
                            <span>{submitting ? 'Posting…' : 'Post'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
