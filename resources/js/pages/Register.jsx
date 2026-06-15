import React, { useState } from 'react';
import { asset } from '../lib/asset';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Shapes from '../components/Shapes';

export default function Register() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const loading = useAuthStore((s) => s.loading);
    const register = useAuthStore((s) => s.register);

    const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', password_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    if (!loading && user) return <Navigate to="/" replace />;

    const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    const err = (field) => errors[field] && <small style={{ color: '#e74c3c' }}>{errors[field][0]}</small>;

    const onSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);
        try {
            await register(form);
            navigate('/', { replace: true });
        } catch (error) {
            setErrors(error.response?.data?.errors ?? { email: ['Registration failed.'] });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="_social_registration_wrapper _layout_main_wrapper">
            <Shapes />
            <div className="_social_registration_wrap">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-xl-8 col-lg-8 col-md-12 col-sm-12">
                            <div className="_social_registration_right">
                                <div className="_social_registration_right_image">
                                    <img src={asset('/assets/images/registration.png')} alt="Image" />
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-4 col-lg-4 col-md-12 col-sm-12">
                            <div className="_social_registration_content">
                                <div className="_social_registration_right_logo _mar_b28">
                                    <img src={asset('/assets/images/logo.svg')} alt="Image" className="_right_logo" />
                                </div>
                                <p className="_social_registration_content_para _mar_b8">Get Started Now</p>
                                <h4 className="_social_registration_content_title _titl4 _mar_b50">Registration</h4>
                                <form className="_social_registration_form" onSubmit={onSubmit}>
                                    <div className="row">
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <div className="_social_registration_form_input _mar_b14">
                                                <label className="_social_registration_label _mar_b8">First Name</label>
                                                <input type="text" name="first_name" value={form.first_name} onChange={onChange} className="form-control _social_registration_input" required />
                                                {err('first_name')}
                                            </div>
                                        </div>
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <div className="_social_registration_form_input _mar_b14">
                                                <label className="_social_registration_label _mar_b8">Last Name</label>
                                                <input type="text" name="last_name" value={form.last_name} onChange={onChange} className="form-control _social_registration_input" required />
                                                {err('last_name')}
                                            </div>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <div className="_social_registration_form_input _mar_b14">
                                                <label className="_social_registration_label _mar_b8">Email</label>
                                                <input type="email" name="email" value={form.email} onChange={onChange} className="form-control _social_registration_input" autoComplete="email" required />
                                                {err('email')}
                                            </div>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <div className="_social_registration_form_input _mar_b14">
                                                <label className="_social_registration_label _mar_b8">Password</label>
                                                <input type="password" name="password" value={form.password} onChange={onChange} className="form-control _social_registration_input" autoComplete="new-password" required />
                                                {err('password')}
                                            </div>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <div className="_social_registration_form_input _mar_b14">
                                                <label className="_social_registration_label _mar_b8">Repeat Password</label>
                                                <input type="password" name="password_confirmation" value={form.password_confirmation} onChange={onChange} className="form-control _social_registration_input" autoComplete="new-password" required />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-12 col-xl-12 col-md-12 col-sm-12">
                                            <div className="form-check _social_registration_form_check">
                                                <input className="form-check-input _social_registration_form_check_input" type="checkbox" id="agree" defaultChecked />
                                                <label className="form-check-label _social_registration_form_check_label" htmlFor="agree">I agree to terms &amp; conditions</label>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
                                            <div className="_social_registration_form_btn _mar_t40 _mar_b60">
                                                <button type="submit" className="_social_registration_form_btn_link _btn1" disabled={submitting}>
                                                    {submitting ? 'Creating account…' : 'Register now'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                                <div className="row">
                                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                        <div className="_social_registration_bottom_txt">
                                            <p className="_social_registration_bottom_txt_para">Already have an account? <Link to="/login">Login</Link></p>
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
