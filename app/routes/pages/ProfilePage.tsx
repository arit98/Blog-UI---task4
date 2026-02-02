import React, { useEffect, useState } from 'react';
import { IoLocationOutline, IoCalendarOutline } from 'react-icons/io5';
import { FaFacebookF, FaLinkedinIn, FaTwitter, FaGithub } from 'react-icons/fa';
import Blogs from '~/Components/Blogs';
import { useNavigate, useParams } from 'react-router';
import AuthService from '~/services/authService';
import BlogService from '~/services/blogService';
import Loader from '~/Components/Loader';
import { showCustomToast } from '~/utils/toast';

const ProfilePage = () => {
    const { _id } = useParams();
    const [activeTab, setActiveTab] = useState('posts');
    const [author, setAuthor] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [blogs, setBlogs] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);

    const navigate = useNavigate();

    const fetchAuthor = async (profileId: string) => {
        try {
            setLoading(true);
            const res = await AuthService.getAuthor(profileId);
            const authorData = Array.isArray(res.data) ? res.data[0] : res.data;
            setAuthor(authorData);
            setError(null);
            console.log(authorData);
        } catch (err: any) {
            console.error("Error fetching author:", err);
            setError("Failed to load author profile.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let profileId = _id;

        if (!profileId && typeof window !== 'undefined') {
            const userString = localStorage.getItem("user");
            if (userString) {
                try {
                    const user = JSON.parse(userString);
                    profileId = user._id;
                } catch (e) {
                    console.error("Error parsing user from localStorage", e);
                }
            }
        }

        if (typeof window !== 'undefined') {
            const userString = localStorage.getItem("user");
            if (userString) {
                try {
                    setCurrentUser(JSON.parse(userString));
                } catch (e) {
                    console.error("Error parsing user from localStorage", e);
                }
            }
        }

        if (profileId) {
            fetchAuthor(profileId);
        } else {
            setError("No profile ID found. Please log in to view your profile.");
        }
    }, [_id]);

    const handleDeleteBlog = async (blogId: string) => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        try {
            await BlogService.deleteBlog(blogId);
            setBlogs((prev) => prev.filter((b) => b._id !== blogId));
            showCustomToast("Blog post deleted.", 'success');
        } catch (err) {
            console.error("Failed to delete blog:", err);
            showCustomToast("Failed to delete blog post.", 'error');
        }
    };

    const fetchBlogs = async () => {
        try {
            setLoading(true);
            const res = await BlogService.getBlogs();
            const blogsData = Array.isArray(res.data) ? res.data : [res.data];
            setBlogs(blogsData);
            setError(null);
        } catch (err: any) {
            console.error("Error fetching blogs:", err);
            setError("Failed to load blogs.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    if (loading) {
        return (
            <Loader />
        );
    }

    if (error || !author) {
        return (
            <div className='w-full min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 text-center'>
                <h2 className='text-3xl font-bold mb-4'>{error || "Author not found"}</h2>
                <button
                    onClick={() => window.location.reload()}
                    className='px-6 py-2 bg-white text-black rounded-lg font-bold'
                >
                    Retry
                </button>
            </div>
        );
    }

    const joinedDate = author.createdAt ? new Date(author.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    }) : "Joining Date Unavailable";

    return (
        <div className='w-full min-h-screen dark:bg-[#0a0a0a] bg-[#ECECEC] text-white font-sans overflow-x-hidden'>
            {/* Background Blurs */}
            <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none' />
            <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none' />

            {/* Banner Section */}
            <div className='relative w-full h-[300px] overflow-hidden'>
                <img
                    className='w-full h-full object-cover opacity-80'
                    src={author.coverImage || "/assets/cover.png"}
                    alt="Cover"
                />
                <div className='absolute inset-0 bg-linear-to-t dark:from-[#0a0a0a] from-[#e7e7e7] to-transparent' />
            </div>

            {/* Profile Content */}
            <div className='max-w-7xl mx-auto px-6 relative -mt-32 pb-20'>
                <div className='flex flex-col lg:flex-row gap-10'>

                    {/* Left Sidebar: Profile Details */}
                    <div className='w-full lg:w-[320px] shrink-0'>
                        <div className='sticky top-24 space-y-8'>
                            {/* Avatar & Basic Info */}
                            <div className='flex flex-col items-center lg:items-start text-center lg:text-left'>
                                <div className='w-48 h-48 rounded-3xl border-4 border-zinc-900 overflow-hidden shadow-2xl bg-zinc-800 relative z-10'>
                                    <img
                                        className='w-full h-full object-cover'
                                        src={author.avatar || "/assets/avatar.svg"}
                                        alt={author.fullName}
                                    />
                                </div>
                                <div className='mt-6 space-y-1.5'>
                                    <h1 className='text-3xl font-bold tracking-tight dark:text-white text-zinc-900'>{author.fullName}</h1>
                                    <p className='dark:text-zinc-500 text-zinc-500 font-medium'>@{author.username}</p>
                                </div>
                                {
                                    currentUser && currentUser._id === author._id &&
                                    <button onClick={() => navigate('/edit-profile')} className='w-full mt-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-zinc-200 transition-all active:scale-[0.98] cursor-pointer'>
                                        Edit Profile
                                    </button>
                                }
                            </div>

                            {/* Bio & Stats */}
                            <div className={`space-y-6 pt-8 ${currentUser && currentUser._id === author._id ? 'border-t border-zinc-900' : ''}`}>
                                <div className='flex justify-between items-center py-4 px-6 dark:bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-zinc-800/50'>
                                    <div className='text-center'>
                                        <p className='text-xl font-bold dark:text-zinc-500 text-zinc-500'>{author.postsCount || "0"}</p>
                                        <p className='text-[10px] uppercase dark:text-zinc-500 text-zinc-500 font-bold tracking-widest'>Posts</p>
                                    </div>
                                    <div className='text-center'>
                                        <p className='text-xl font-bold dark:text-zinc-500 text-zinc-500'>{author.followersCount || "0"}</p>
                                        <p className='text-[10px] uppercase dark:text-zinc-500 text-zinc-500 font-bold tracking-widest'>Followers</p>
                                    </div>
                                    <div className='text-center'>
                                        <p className='text-xl font-bold dark:text-zinc-500 text-zinc-500'>{author.followingCount || "0"}</p>
                                        <p className='text-[10px] uppercase dark:text-zinc-500 text-zinc-500 font-bold tracking-widest'>Following</p>
                                    </div>
                                </div>

                                <div className='space-y-3 text-zinc-400 text-sm'>
                                    <div className='flex items-center gap-3'>
                                        <IoLocationOutline size={18} className='text-zinc-600' />
                                        <span>{author.location || "Not Found"}</span>
                                    </div>
                                    <div className='flex items-center gap-3'>
                                        <IoCalendarOutline size={18} className='text-zinc-600' />
                                        <span>Joined {joinedDate}</span>
                                    </div>
                                </div>

                                {/* Social Links */}
                                <div className='flex gap-4 pt-4'>
                                    {[FaGithub, FaTwitter, FaLinkedinIn, FaFacebookF].map((Icon, i) => (
                                        <a key={i} href="#" className='w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all border border-zinc-800'>
                                            <Icon size={18} />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Main Area: Feed */}
                    <div className='flex-1 space-y-10'>
                        {/* Feed Tabs */}
                        <div className='flex items-center gap-8 border-b border-zinc-900 pb-px mb-4'>
                            <button
                                onClick={() => setActiveTab('posts')}
                                className={`pb-4 font-bold text-sm tracking-wide transition-all cursor-pointer ${activeTab === 'posts' ? 'dark:text-white text-zinc-800 border-b-2 border-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                Recent Posts
                            </button>
                            <button
                                onClick={() => setActiveTab('about')}
                                className={`pb-4 font-bold text-sm tracking-wide transition-all cursor-pointer ${activeTab === 'about' ? 'dark:text-white text-zinc-800 border-b-2 border-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                About
                            </button>
                        </div>

                        {/* Tab Content */}
                        {activeTab === 'posts' ? (
                            <div className='space-y-10'>
                                {/* Blog Feed */}
                                <div className='space-y-10'>
                                    {blogs
                                        .filter((blog) => {
                                            const blogAuthorId = typeof blog.author === 'object' ? blog.author._id : blog.author;
                                            return blogAuthorId === author._id;
                                        })
                                        .map((blog, index) => (
                                            <div key={blog._id || index} className='pt-10 first:pt-0'>
                                                <Blogs
                                                    blog={blog}
                                                    index={index}
                                                    isOwner={currentUser && author && currentUser._id === author._id}
                                                    onDelete={() => handleDeleteBlog(blog._id)}
                                                />
                                            </div>
                                        ))}
                                </div>

                                <div className='pt-10 flex justify-center'>
                                    {
                                        blogs.length && (
                                            <button className='px-8 py-3 rounded-full border border-zinc-800 text-zinc-400 font-medium hover:bg-zinc-900 hover:text-white transition-all cursor-pointer'>
                                                Load more posts
                                            </button>
                                        )
                                    }
                                </div>
                            </div>
                        ) : (
                            <div className='space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500'>
                                <div className='space-y-6'>
                                    <div className='space-y-4'>
                                        <h3 className='text-xl font-bold'>About {author.fullName}</h3>
                                        <p className='text-zinc-400 leading-relaxed text-lg font-light'>
                                            {author.bio || "Crafting digital experiences and sharing insights on modern web technologies. This author prefers to let their work speak for itself!"}
                                        </p>
                                    </div>

                                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                        <div className='p-5 bg-zinc-900/30 rounded-2xl border border-zinc-800/30 flex flex-col gap-1'>
                                            <span className='text-xs uppercase text-zinc-500 font-bold tracking-widest'>Username</span>
                                            <span className='text-lg font-medium'>@{author.username}</span>
                                        </div>
                                        <div className='p-5 bg-zinc-900/30 rounded-2xl border border-zinc-800/30 flex flex-col gap-1'>
                                            <span className='text-xs uppercase text-zinc-500 font-bold tracking-widest'>Email Address</span>
                                            <span className='text-lg font-medium'>{author.email}</span>
                                        </div>
                                        <div className='p-5 bg-zinc-900/30 rounded-2xl border border-zinc-800/30 flex flex-col gap-1'>
                                            <span className='text-xs uppercase text-zinc-500 font-bold tracking-widest'>Member Since</span>
                                            <span className='text-lg font-medium'>{joinedDate}</span>
                                        </div>
                                        <div className='p-5 bg-zinc-900/30 rounded-2xl border border-zinc-800/30 flex flex-col gap-1'>
                                            <span className='text-xs uppercase text-zinc-500 font-bold tracking-widest'>Profile Last Updated</span>
                                            <span className='text-lg font-medium'>
                                                {author.updatedAt ? new Date(author.updatedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Recently'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className='p-6 bg-blue-500/5 rounded-2xl border border-blue-500/10'>
                                        <div className='flex items-center gap-3 mb-2 text-blue-400'>
                                            <div className='w-2 h-2 rounded-full bg-blue-400 animate-pulse' />
                                            <span className='text-sm font-bold uppercase tracking-wider'>Profile Status</span>
                                        </div>
                                        <p className='text-zinc-400 text-sm'>
                                            This profile is verified and active. All posts are subject to community guidelines.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
