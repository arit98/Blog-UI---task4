import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { IoArrowBack, IoCamera, IoLocationOutline, IoMailOutline, IoPersonOutline, IoTextOutline, IoLockClosedOutline, IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import AuthService from '~/services/authService';
import Loader from '~/Components/Loader';
import { showCustomToast } from '~/utils/toast';
import axios from 'axios';
import { RiLoader2Line } from 'react-icons/ri';
import { BiNavigation } from 'react-icons/bi';

const EditProfile = () => {
    const navigate = useNavigate();
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [author, setAuthor] = useState<any>(null);
    const [isLocating, setIsLocating] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        username: '',
        email: '',
        bio: '',
        location: '',
        password: '',
        avatar: '',
        coverImage: ''
    });

    const [previews, setPreviews] = useState({
        avatar: '',
        coverImage: ''
    });

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            showCustomToast("Geolocation is not supported by your browser", "error");
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                try {
                    const response = await axios.get(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`
                    );
                    const data = response.data;

                    const locationString = data.address
                        ? `${data.address.city || data.address.town || data.address.village || ""}, ${data.address.state || ""
                            }, ${data.address.country || ""}`
                            .replace(/^,\s*/, "")
                            .replace(/,\s*,/g, ",")
                            .trim()
                        : data.display_name;

                    setFormData(prev => ({ ...prev, location: locationString }));
                    showCustomToast("Location updated!", "success");
                } catch (error) {
                    showCustomToast("Failed to fetch location details", "error");
                } finally {
                    setIsLocating(false);
                }
            },
            (error) => {
                setIsLocating(false);
                showCustomToast("Unable to retrieve your location", "error");
            }
        );
    };

    useEffect(() => {
        const fetchUserData = async () => {
            if (typeof window === 'undefined') return;

            const userString = localStorage.getItem("user");
            if (userString) {
                try {
                    const user = JSON.parse(userString);
                    setLoading(true);
                    const res = await AuthService.getAuthor(user._id);
                    const authorData = Array.isArray(res.data) ? res.data[0] : res.data;

                    setAuthor(authorData);
                    setFormData({
                        fullName: authorData.fullName || '',
                        username: authorData.username || '',
                        email: authorData.email || '',
                        bio: authorData.bio || '',
                        location: authorData.location || '',
                        password: '', // Keep password empty for security
                        avatar: authorData.avatar || '',
                        coverImage: authorData.coverImage || ''
                    });
                    setPreviews({
                        avatar: authorData.avatar || '',
                        coverImage: authorData.coverImage || ''
                    });
                } catch (e) {
                    console.error("Error fetching user data", e);
                } finally {
                    setLoading(false);
                }
            } else {
                navigate('/login');
            }
        };

        fetchUserData();
    }, [navigate]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'coverImage') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setPreviews(prev => ({ ...prev, [type]: base64String }));
                setFormData(prev => ({ ...prev, [type]: base64String }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!author?._id) return;

        try {
            setSaving(true);
            const dataToUpdate = { ...formData };
            if (!dataToUpdate.password) delete (dataToUpdate as any).password;

            const res = await AuthService.updateProfile(author._id, dataToUpdate);

            const userString = localStorage.getItem("user");
            if (userString) {
                const user = JSON.parse(userString);
                const updatedUser = { ...user, ...res.data };
                localStorage.setItem("user", JSON.stringify(updatedUser));
            }

            console.log(res);

            showCustomToast("Profile updated successfully!", 'success');
            navigate(`/edit-profile`);
        } catch (err) {
            console.error("Error updating profile:", err);
            showCustomToast("Failed to update profile. Please try again.", 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!author?._id) return;

        try {
            setDeleting(true);
            await AuthService.deleteAccount(author._id);
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            localStorage.removeItem("token");
            showCustomToast("Account deleted successfully.", 'success');
            navigate('/');
        } catch (err) {
            console.error("Error deleting account:", err);
            showCustomToast("Failed to delete account. Please try again.", 'error');
        } finally {
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    if (loading) return <Loader />;

    return (
        <div className='w-full min-h-screen bg-[#111111] text-white font-sans overflow-x-hidden pb-20'>
            {/* Background Blurs */}
            <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none' />
            <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none' />

            {/* Header */}
            <div className='max-w-4xl mx-auto px-6 py-8 flex items-center gap-4 relative z-20'>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className='w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800 hover:bg-zinc-800 transition-all cursor-pointer'
                >
                    <IoArrowBack size={20} />
                </button>
                <h1 className='text-2xl font-bold'>Edit Profile</h1>
            </div>


            <form onSubmit={handleSubmit} className='max-w-4xl mx-auto px-6 relative z-10'>
                {/* Banner Section */}
                <div className='relative w-full h-[240px] rounded-3xl overflow-hidden group'>
                    <img
                        className='w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105'
                        src={previews.coverImage || "/assets/cover.png"}
                        alt="Cover"
                    />
                    <div className='absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                        <button
                            type="button"
                            onClick={() => coverInputRef.current?.click()}
                            className='flex items-center gap-2 bg-white/20 backdrop-blur-md px-6 py-3 rounded-xl font-bold hover:bg-white/30 transition-all cursor-pointer'
                        >
                            <IoCamera size={20} />
                            Change Cover
                        </button>
                    </div>
                    <input
                        type="file"
                        ref={coverInputRef}
                        className='hidden'
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, 'coverImage')}
                    />
                </div>

                {/* Avatar*/}
                <div className='relative -mt-16 ml-8 mb-20 z-20'>
                    <div className='relative w-32 h-32 rounded-3xl border-4 border-[#0a0a0a] overflow-hidden shadow-2xl bg-zinc-800 group/avatar'>
                        <img
                            className='w-full h-full object-cover'
                            src={previews.avatar || "/assets/avatar.svg"}
                            alt="Avatar"
                        />
                        <div className='absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-300 cursor-pointer'
                            onClick={() => avatarInputRef.current?.click()}
                        >
                            <IoCamera size={24} />
                        </div>
                    </div>
                    <input
                        type="file"
                        ref={avatarInputRef}
                        className='hidden'
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, 'avatar')}
                    />
                </div>

                {/* Form Fields */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                    {/* Full Name */}
                    <div className='space-y-3'>
                        <label className='text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2'>
                            <IoPersonOutline /> Full Name
                        </label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            placeholder="Your full name"
                            className='w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all'
                        />
                    </div>

                    {/* Username */}
                    <div className='space-y-3'>
                        <label className='text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2'>
                            <IoPersonOutline /> Username
                        </label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleInputChange}
                            placeholder="username"
                            className='w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all'
                        />
                    </div>

                    {/* Email */}
                    <div className='space-y-3'>
                        <label className='text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2'>
                            <IoMailOutline /> Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="your@email.com"
                            className='w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all'
                        />
                    </div>

                    {/* Location */}
                    <div className='space-y-3'>
                        <label className='text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2'>
                            <IoLocationOutline /> Location
                        </label>
                        <div className='relative'>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleInputChange}
                                placeholder="City, Country"
                                className='w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 padding-right-12 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all pr-12'
                            />
                            <button
                                type="button"
                                onClick={getCurrentLocation}
                                disabled={isLocating}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                                title="Get Current Location"
                            >
                                {isLocating ? (
                                    <RiLoader2Line className="animate-spin" size={20} />
                                ) : (
                                    <BiNavigation size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Bio */}
                    <div className='md:col-span-2 space-y-3'>
                        <label className='text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2'>
                            <IoTextOutline /> Bio
                        </label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleInputChange}
                            rows={4}
                            placeholder="Tell us about yourself..."
                            className='w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all resize-none'
                        />
                    </div>

                    {/* Password */}
                    <div className='md:col-span-2 space-y-3'>
                        <label className='text-sm font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2'>
                            <IoLockClosedOutline /> New Password (leave blank to keep current)
                        </label>
                        <div className='relative'>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                placeholder="••••••••"
                                className='w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all'
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className='absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors cursor-pointer'
                            >
                                {showPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className='mt-12 flex flex-col sm:flex-row gap-4'>
                    <button
                        type="submit"
                        disabled={saving || deleting}
                        className='flex-1 py-4 bg-white text-black rounded-2xl font-bold hover:bg-zinc-200 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center'
                    >
                        {saving ? (
                            <div className='flex items-center gap-3'>
                                <div className='w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin' />
                                Saving Changes...
                            </div>
                        ) : "Save Changes"}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className='flex-1 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all border border-zinc-800 cursor-pointer'
                    >
                        Cancel
                    </button>
                </div>

                {/* Danger Zone */}
                <div className='mt-20 pt-10 border-t border-zinc-800/50'>
                    <div className='bg-red-500/5 border border-red-500/10 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6'>
                        <div>
                            <h3 className='text-xl font-bold text-red-500 mb-2'>Danger Zone</h3>
                            <p className='text-zinc-400'>Once you delete your account, there is no going back. Please be certain.</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowDeleteModal(true)}
                            className='w-full md:w-auto px-8 py-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl font-bold hover:bg-red-500 hover:text-white transition-all cursor-pointer'
                        >
                            Delete Account
                        </button>
                    </div>
                </div>
            </form>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className='fixed inset-0 z-100 flex items-center justify-center px-6'>
                    <div className='absolute inset-0 bg-black/80 backdrop-blur-sm' onClick={() => setShowDeleteModal(false)} />
                    <div className='relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-300'>
                        <h2 className='text-2xl font-bold mb-4'>Are you absolutely sure?</h2>
                        <p className='text-zinc-400 mb-8 leading-relaxed'>
                            This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
                        </p>
                        <div className='flex flex-col gap-3'>
                            <button
                                onClick={handleDeleteAccount}
                                disabled={deleting}
                                className='w-full py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all flex items-center justify-center'
                            >
                                {deleting ? (
                                    <div className='flex items-center gap-3'>
                                        <div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                                        Deleting...
                                    </div>
                                ) : "Yes, Delete My Account"}
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className='w-full py-4 bg-zinc-800 text-white rounded-2xl font-bold hover:bg-zinc-700 transition-all'
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EditProfile;