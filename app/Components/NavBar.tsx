import { useEffect, useRef, useState } from 'react';
import { IoClose, IoMenu, IoMoonOutline, IoSearchOutline, IoSunnyOutline } from 'react-icons/io5'
import { Link, useNavigate } from 'react-router'
import { useTheme } from '../context/ThemeContext'
import AuthService from '~/services/authService';
import BlogService from '~/services/blogService';

const NavBar = () => {
    const { theme, toggleTheme } = useTheme();
    const [user, setUser] = useState<any>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState("");
    const [allBlogs, setAllBlogs] = useState<any[]>([]);
    const [allAuthors, setAllAuthors] = useState<any[]>([]);
    const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
    const [filteredAuthors, setFilteredAuthors] = useState<any[]>([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

    useEffect(() => {
        const fetchSearchData = async () => {
            try {
                const [blogsRes, authorsRes] = await Promise.all([
                    BlogService.getBlogs(),
                    AuthService.getAllAuthors()
                ]);

                setAllBlogs(blogsRes?.data || []);
                setAllAuthors(authorsRes?.data || []);
            } catch (error) {
                console.error("Error fetching search data:", error);
            }
        };
        fetchSearchData();
    }, []);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (!query.trim()) {
            setFilteredBlogs([]);
            setFilteredAuthors([]);
            return;
        }

        const lowerQuery = query.toLowerCase();

        if (Array.isArray(allBlogs)) {
            setFilteredBlogs(allBlogs.filter(blog => blog.title && blog.title.toLowerCase().includes(lowerQuery)));
        }

        if (Array.isArray(allAuthors)) {
            setFilteredAuthors(allAuthors.filter(author =>
                (author.fullName && author.fullName.toLowerCase().includes(lowerQuery)) ||
                (author.username && author.username.toLowerCase().includes(lowerQuery))
            ));
        }
    };

    const renderSearchResults = () => (
        <>
            {filteredAuthors.length > 0 && (
                <div className="p-2">
                    <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-2 mb-1">Authors</h3>
                    {filteredAuthors.map(author => (
                        <Link
                            key={author._id}
                            to={`/profile/${author._id}`}
                            className="flex items-center gap-3 p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                            <img src={author.avatar || "/assets/avatar.png"} alt={author.username} className="w-8 h-8 rounded-full object-cover" />
                            <div>
                                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{author.fullName}</p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">@{author.username}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {filteredAuthors.length > 0 && filteredBlogs.length > 0 && (
                <div className="border-t border-gray-100 dark:border-zinc-800 my-1"></div>
            )}

            {filteredBlogs.length > 0 && (
                <div className="p-2">
                    <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-2 mb-1">Posts</h3>
                    {filteredBlogs.map(blog => (
                        <Link
                            key={blog._id}
                            to={`/blog/${blog._id}`}
                            className="block p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 line-clamp-1">{blog.title}</p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">{blog.description || "No description"}</p>
                        </Link>
                    ))}
                </div>
            )}
        </>
    );

    useEffect(() => {
        const checkUser = () => {
            if (typeof window !== 'undefined') {
                const userString = localStorage.getItem("user");
                if (userString) {
                    try {
                        setUser(JSON.parse(userString));
                    } catch (error) {
                        console.error("Error parsing user from localStorage:", error);
                        setUser(null);
                    }
                } else {
                    setUser(null);
                }
            }
        };

        checkUser();

        window.addEventListener('auth-change', checkUser);
        return () => window.removeEventListener('auth-change', checkUser);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        if (isDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isDropdownOpen]);

    return (
        <nav className='relative z-50 flex justify-between items-center p-4 border-b bg-[#DCDCDC] dark:bg-zinc-900/80 backdrop-blur-md border-gray-200 dark:border-blue-500 duration-300'>
            <div className='flex items-center gap-2 md:gap-4'>
                <Link to={"/"} className='cursor-pointer flex items-center gap-2'>
                    <div className='w-8 h-8 md:w-10 md:h-10'>
                        <img className='w-full h-full' src={"/assets/logo.svg"} alt="Logo" />
                    </div>
                    <h1 className='text-xl md:2xl font-semibold tracking-tight hidden sm:block'>Silent Draft</h1>
                </Link>

                {/* Desktop Search */}
                <div className='relative hidden md:flex items-center group ml-4'>
                    <IoSearchOutline className='absolute left-3 text-zinc-500 text-xl group-focus-within:text-zinc-800 dark:group-focus-within:text-white transition-colors' />
                    <input
                        type="text"
                        placeholder='Search'
                        value={searchQuery}
                        onChange={handleSearch}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                        className='p-2 pl-10 pr-4 bg-gray-100 dark:bg-[#1c1c1c] text-zinc-900 dark:text-white rounded-full outline-none focus:ring-1 focus:ring-blue-500/50 transition-all w-64 placeholder:text-zinc-500'
                    />

                    {isSearchFocused && searchQuery && (filteredBlogs.length > 0 || filteredAuthors.length > 0) && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto">
                            {renderSearchResults()}
                        </div>
                    )}
                </div>
            </div>

            <ul className='flex gap-2 md:gap-4 items-center'>
                {/* Mobile Search Toggle */}
                <button
                    onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                    className='md:hidden p-2 text-xl text-zinc-600 dark:text-zinc-300'
                >
                    <IoSearchOutline />
                </button>

                <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
                    {theme === 'dark' ? (
                        <IoSunnyOutline className='text-zinc-500 dark:text-white text-xl' />
                    ) : (
                        <IoMoonOutline className='text-zinc-500 dark:text-white text-xl' />
                    )}
                </button>
                {
                    !user ? (
                        <Link className='bg-zinc-900 dark:bg-zinc-50 px-4 py-2 rounded-full text-white dark:text-[#121212] hover:bg-zinc-800 dark:hover:bg-gray-200 transition-colors text-sm md:text-base' to="/auth/login">Login</Link>
                    ) : (
                        <div className='relative' ref={dropdownRef}>
                            <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className='flex items-center gap-2'>
                                <img src={user.avatar} alt="" className='md:w-10 md:h-10 w-8 h-8 rounded-full bg-zinc-800/50 object-cover cursor-pointer' />
                            </button>
                            {
                                isDropdownOpen && (
                                    <div className='absolute right-0 top-full mt-2 w-48 bg-white dark:bg-zinc-900 rounded-lg shadow-lg py-2 z-50 border border-gray-200 dark:border-zinc-700 duration-300'>
                                        <Link
                                            to={`/profile/${user._id}`}
                                            onClick={() => setIsDropdownOpen(false)}
                                            className='block px-4 py-2 text-zinc-900 dark:text-white hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer'
                                        >
                                            Profile
                                        </Link>
                                        <hr className="border-gray-100 dark:border-zinc-800" />
                                        <button
                                            onClick={() => {
                                                AuthService.logout();
                                                setIsDropdownOpen(false);
                                                navigate("/");
                                            }}
                                            className='w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer'
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )
                            }
                        </div>
                    )
                }
            </ul>

            {/* Mobile Search Overlay */}
            {isMobileSearchOpen && (
                <div className="absolute top-0 left-0 w-full h-full bg-white dark:bg-zinc-900 z-60 flex items-center px-4">
                    <div className='relative flex-1 flex items-center'>
                        <IoSearchOutline className='absolute left-3 text-zinc-500 text-xl' />
                        <input
                            autoFocus
                            type="text"
                            placeholder='Search'
                            value={searchQuery}
                            onChange={handleSearch}
                            className='w-full p-2 pl-10 pr-10 bg-gray-100 dark:bg-[#1c1c1c] text-zinc-900 dark:text-white rounded-full outline-none focus:ring-1 focus:ring-blue-500/50'
                        />
                        <button
                            onClick={() => setIsMobileSearchOpen(false)}
                            className='absolute right-3 text-zinc-500'
                        >
                            <IoClose className='text-xl' />
                        </button>

                        {searchQuery && (filteredBlogs.length > 0 || filteredAuthors.length > 0) && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl overflow-hidden z-50 max-h-[80vh] overflow-y-auto">
                                {renderSearchResults()}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    )
}

export default NavBar
