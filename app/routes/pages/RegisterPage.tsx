import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '~/services/authService';
import { showCustomToast } from '~/utils/toast';

const RegisterPage = () => {
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            if (password !== confirmPassword) {
                setError('Passwords do not match');
            } else {
                const avatar = 'https://res.cloudinary.com/duywube2t/image/upload/v1768937553/avatar_oncame.svg';
                const coverImage = 'https://res.cloudinary.com/duywube2t/image/upload/v1768935635/authors/cover/oraauuyh7xqsk8u16dar.jpg';
                const res = await authService.register(fullName, username, email, password, avatar, coverImage);

                if (res?.data?.accessToken) {
                    localStorage.setItem('token', res.data.accessToken);
                    if (res.data.author) {
                        localStorage.setItem('user', JSON.stringify(res.data.author));
                    }
                    window.dispatchEvent(new Event("auth-change"));
                    navigate('/');
                }
                showCustomToast('Registration successful!', 'success');
            }
        } catch (error: any) {
            showCustomToast(error.response?.data?.message || 'Registration failed', 'error');
        }
    };

    useEffect(() => {
        if (localStorage.getItem('token')) {
            navigate('/');
        }
    }, []);

    return (
        <div className='w-full min-h-screen relative overflow-hidden bg-[#0a0a0a] flex items-center justify-center p-4'>
            {/* background */}
            <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full' />
            <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full' />
            {/* card */}
            <div className='w-full max-w-[450px] relative z-10'>
                <div className='bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-2xl p-8 shadow-2xl'>
                    <div className='mb-8 text-center'>
                        <h1 className='text-4xl font-black text-white tracking-tight mb-2'>
                            Create Account
                        </h1>
                        <p className='text-zinc-400 text-sm'>
                            Join us and start your journey
                        </p>
                    </div>

                    <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
                        <div className='space-y-1'>
                            <label className='text-[10px] font-semibold text-zinc-500 uppercase tracking-widest ml-1'>
                                Full Name
                            </label>
                            <input
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                type="text"
                                placeholder='John Doe'
                                className='w-full h-11 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <div className='space-y-1'>
                            <label className='text-[10px] font-semibold text-zinc-500 uppercase tracking-widest ml-1'>
                                Username
                            </label>
                            <input
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                type="text"
                                placeholder='johndoe123'
                                className='w-full h-11 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <div className='space-y-1'>
                            <label className='text-[10px] font-semibold text-zinc-500 uppercase tracking-widest ml-1'>
                                Email Address
                            </label>
                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                type="email"
                                placeholder='john@example.com'
                                className='w-full h-11 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <div className='space-y-1'>
                            <label className='text-[10px] font-semibold text-zinc-500 uppercase tracking-widest ml-1'>
                                Password
                            </label>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                type="password"
                                placeholder='••••••••'
                                className='w-full h-11 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <div className='space-y-1'>
                            <label className='text-[10px] font-semibold text-zinc-500 uppercase tracking-widest ml-1'>
                                Confirm Password
                            </label>
                            <input
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                type="password"
                                placeholder='••••••••'
                                className='w-full h-11 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <p className="text-red-500 text-xs mt-2">{error}</p>

                        <button
                            type='submit'
                            className='group relative w-full h-12 mt-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all duration-300 overflow-hidden shadow-lg shadow-blue-900/20  cursor-pointer'
                        >
                            <span className='relative z-10'>Sign Up</span>
                            <div className='absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700' />
                        </button>
                    </form>

                    <p className='mt-8 text-center text-zinc-500 text-sm'>
                        Already have an account? <a href="/auth/login" className='text-white font-semibold hover:underline decoration-blue-500 underline-offset-4 transition-all'>Log in</a>
                    </p>
                </div>

                {/* footer */}
                <p className='mt-6 text-center text-zinc-600 text-xs tracking-wide uppercase'>
                    Secure Authentication &copy; 2026 Blog App
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;