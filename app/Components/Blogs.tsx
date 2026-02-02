import React from 'react'
import { Link, useNavigate } from 'react-router'
import { IoShareSocialOutline } from 'react-icons/io5'
import { LuDot } from 'react-icons/lu'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'

const Blogs = ({ blog, index, isOwner, onDelete }: { blog: any, index: number, isOwner?: boolean, onDelete?: () => void }) => {
    const { title, content, images, createdAt, category, author } = blog;

    // date format
    const date = createdAt ? new Date(createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
    }) : 'Jan 09, 2026';

    // strip html imahes
    const stripHtml = (html: string) => {
        if (!html) return "";
        return html.replace(/<[^>]*>?/gm, '');
    };

    const navigate = useNavigate();

    return (
        <div className='w-full h-auto px-4 md:px-0 md:pl-8 flex flex-col'>
            <div className='w-full border-b border-gray-200 dark:border-[#34343493] py-6 flex flex-col md:flex-row gap-6 md:gap-8 items-start' key={index}>
                <div className='w-full md:min-w-[280px] md:w-[280px] h-[200px] md:h-[180px] shrink-0'>
                    <img
                        className='h-full w-full rounded-md object-cover'
                        src={(images && images.length > 0) ? images[0].url : "/assets/image1.png"}
                        alt={title}
                    />
                </div>
                <div className='flex flex-col gap-2 w-full py-2'>
                    <h5 className='text-zinc-600 dark:text-zinc-400 text-sm font-medium'>
                        {author && typeof author === 'object' ? (
                            <Link to={`/profile/${author._id}`} className="hover:text-blue-500 hover:underline">
                                {author.fullName}
                            </Link>
                        ) : (
                            author || "No Author"
                        )} - {date}
                    </h5>
                    <h2 onClick={() => navigate(`/blog/${blog._id}`)} className='text-2xl font-bold text-zinc-900 dark:text-white leading-tight cursor-pointer hover:text-blue-500 hover:underline transition-colors'>
                        {title}
                    </h2>
                    <p className='text-zinc-600 dark:text-zinc-400 text-[15px] leading-relaxed line-clamp-3 md:line-clamp-2'>
                        {stripHtml(content)}
                    </p>
                    <div className='flex items-center gap-2 mt-4'>
                        <span onClick={() => navigate(`/category/${category._id}`)} className='text-blue-500 font-medium text-sm cursor-pointer hover:text-blue-600 transition-colors hover:underline'>
                            {typeof category === 'object' && category !== null ? category.name : (category || "No Category")}
                        </span>
                        <LuDot className='text-zinc-600' />
                        <IoShareSocialOutline className='text-zinc-500 dark:text-zinc-400 text-lg cursor-pointer hover:text-zinc-900 dark:hover:text-white transition-colors' />

                        {isOwner && (
                            <div className="flex items-center gap-4 ml-auto pt-2 sm:pt-0">
                                <button
                                    onClick={() => navigate(`/blog/edit/${blog._id}`)}
                                    className="flex items-center gap-1.5 text-zinc-500 hover:text-blue-500 transition-colors cursor-pointer text-sm font-medium"
                                >
                                    <FiEdit2 size={16} />
                                    <span>Edit</span>
                                </button>
                                <button
                                    onClick={onDelete}
                                    className="flex items-center gap-1.5 text-zinc-500 hover:text-red-500 transition-colors cursor-pointer text-sm font-medium"
                                >
                                    <FiTrash2 size={16} />
                                    <span>Delete</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Blogs