import React, { useState } from 'react';
import { asset } from '../lib/asset';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Shapes from '../components/Shapes';

export default function Login() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const loading = useAuthStore((s) => s.loading);
    const login = useAuthStore((s) => s.login);

    const [form, setForm] = useState({ email: '', password: '', remember: true });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    if (!loading && user) return <Navigate to="/" replace />;

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);
        try {
            await login(form);
            navigate('/', { replace: true });
        } catch (err) {
            setErrors(err.response?.data?.errors ?? { email: [err.response?.data?.message ?? 'Login failed.'] });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="_social_login_wrapper _layout_main_wrapper">
            <Shapes />
            <div className="_social_login_wrap">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-xl-8 col-lg-8 col-md-12 col-sm-12">
                            <div className="_social_login_left">
                                <div className="_social_login_left_image">
                                    <img src={asset('/assets/images/login.png')} alt="Image" className="_left_img" />
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-4 col-lg-4 col-md-12 col-sm-12">
                            <div className="_social_login_content">
                                <div className="_social_login_left_logo _mar_b28">
                                    <img src={asset('/assets/images/logo.svg')} alt="Image" className="_left_logo" />
                                </div>
                                <p className="_social_login_content_para _mar_b8">Welcome back</p>
                                <h4 className="_social_login_content_title _titl4 _mar_b50">Login to your account</h4>
                                <form className="_social_login_form" onSubmit={onSubmit}>
                                    <div className="row">
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <div className="_social_login_form_input _mar_b14">
                                                <label className="_social_login_label _mar_b8">Email</label>
                                                <input type="email" name="email" value={form.email} onChange={onChange} className="form-control _social_login_input" autoComplete="email" required />
                                                {errors.email && <small style={{ color: '#e74c3c' }}>{errors.email[0]}</small>}
                                            </div>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <div className="_social_login_form_input _mar_b14">
                                                <label className="_social_login_label _mar_b8">Password</label>
                                                <input type="password" name="password" value={form.password} onChange={onChange} className="form-control _social_login_input" autoComplete="current-password" required />
                                                {errors.password && <small style={{ color: '#e74c3c' }}>{errors.password[0]}</small>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-6 col-xl-6 col-md-6 col-sm-12">
                                            <div className="form-check _social_login_form_check">
                                                <input className="form-check-input _social_login_form_check_input" type="checkbox" name="remember" id="rememberMe" checked={form.remember} onChange={onChange} />
                                                <label className="form-check-label _social_login_form_check_label" htmlFor="rememberMe">Remember me</label>
                                            </div>
                                        </div>
                                        <div className="col-lg-6 col-xl-6 col-md-6 col-sm-12">
                                            <div className="_social_login_form_left">
                                                <p className="_social_login_form_left_para">Forgot password?</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
                                            <div className="_social_login_form_btn _mar_t40 _mar_b60">
                                                <button type="submit" className="_social_login_form_btn_link _btn1" disabled={submitting}>
                                                    {submitting ? 'Logging in…' : 'Login now'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                                <div className="row">
                                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                        <div className="_social_login_bottom_txt">
                                            <p className="_social_login_bottom_txt_para">Dont have an account? <Link to="/register">Create New Account</Link></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
