import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import AuthService from '~/services/authService';
import { showCustomToast } from '~/utils/toast';

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await AuthService.login(email, password);
            console.log("API Response Data:", res);
            if (res?.data?.accessToken) {
                localStorage.setItem("token", res.data.accessToken);
                localStorage.setItem("user", JSON.stringify(res.data.author));
                window.dispatchEvent(new Event("auth-change"));
                showCustomToast('Login successful!', 'success');
                navigate("/");
            }
        } catch (error: any) {
            console.error("Login failed:", error.response?.data || error.message);
            showCustomToast(error.response?.data?.message || "Invalid credentials", 'error');
            setError("Invalid credentials");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (localStorage.getItem("token")) {
            navigate("/")
        }
    }, [])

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
                            Welcome Back
                        </h1>
                        <p className='text-zinc-400 text-sm'>
                            Please enter your details to sign in
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className='flex flex-col gap-5'>
                        <div className='space-y-2'>
                            <label className='text-xs font-semibold text-zinc-500 uppercase tracking-widest ml-1'>
                                Email
                            </label>
                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                type="email"
                                placeholder='Enter your email'
                                className='w-full h-12 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <div className='space-y-2'>
                            <div className='flex justify-between items-center px-1'>
                                <label className='text-xs font-semibold text-zinc-500 uppercase tracking-widest'>
                                    Password
                                </label>
                                <a href="#" className='text-xs text-blue-500 hover:text-blue-400 transition-colors'>
                                    Forgot password?
                                </a>
                            </div>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                type="password"
                                placeholder='••••••••'
                                className='w-full h-12 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300'
                            />
                        </div>

                        <button
                            type='submit'
                            className='group relative w-full h-12 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all duration-300 overflow-hidden shadow-lg shadow-blue-900/20 cursor-pointer'
                        >
                            <span className='relative z-10'>Sign In</span>
                            <div className='absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700' />
                        </button>
                    </form>

                    <p className='mt-8 text-center text-zinc-500 text-sm'>
                        Don't have an account? <a href="/auth/register" className='text-white font-semibold hover:underline decoration-blue-500 underline-offset-4 transition-all'>Create one</a>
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

export default LoginPage;