import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import Blogs from '../../Components/Blogs';
import SideBar from '~/Components/SideBar';
import BlogService from '~/services/blogService';
import CategoryService from '~/services/categoryService';

const Category = () => {
    const { _id } = useParams();
    const [blogs, setBlogs] = useState<any[]>([]);
    const [categoryName, setCategoryName] = useState<string>('');
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        if (!_id) return;
        setLoading(true);
        try {
            const catRes = await CategoryService.getCategoryById(_id);
            const catData = catRes.data || catRes;
            const fetchedCategoryName = catData.name;
            setCategoryName(fetchedCategoryName || "Category");

            const blogRes = await BlogService.getBlogs();
            const allBlogs = blogRes.data || blogRes;

            if (Array.isArray(allBlogs)) {
                const filtered = allBlogs.filter((blog: any) => {
                    const blogCatId = typeof blog.category === 'object' ? blog.category?._id : blog.category;
                    const blogCatName = typeof blog.category === 'object' ? blog.category?.name : null;

                    return blogCatId === _id || (fetchedCategoryName && blogCatName === fetchedCategoryName);
                });
                setBlogs(filtered);
            }
        } catch (error) {
            console.error("Failed to load category data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [_id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-pulse text-muted-foreground">Loading category...</div>
            </div>
        );
    }

    return (
        <div className='w-full flex md:flex-row flex-col items-start justify-between mt-24 px-4'>
            <div className='w-full md:min-w-[900px] flex flex-col items-center'>
                <div className="w-full max-w-[930px] mb-8 pl-8">
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
                        {categoryName}
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        {blogs.length} {blogs.length === 1 ? 'post' : 'posts'}
                    </p>
                </div>

                {blogs && blogs.length > 0 ? blogs.map((item: any, index: number) => {
                    return (
                        <Blogs key={item._id || index} blog={item} index={index} />
                    )
                }) : (
                    <div className="w-full pl-8">
                        <p className="text-gray-500">No blogs found in this category.</p>
                    </div>
                )}
            </div>
            <SideBar />
        </div>
    );
};

export default Category;
