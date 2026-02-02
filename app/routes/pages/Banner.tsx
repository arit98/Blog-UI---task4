import React, { useEffect, useState } from "react";
import { IoShareSocialOutline } from "react-icons/io5";
import { LuDot } from "react-icons/lu";
import { useNavigate } from "react-router";
import Loader from "~/Components/Loader";
import BlogService from "~/services/blogService";

const Banner = () => {
    const [data, setData] = useState<any[]>([]);

    const navigate = useNavigate();

    const loadData = async () => {
        try {
            const res = await BlogService.getBlogs();
            console.log("API Response Data:", res.data);
            setData(res.data);
        } catch (error) {
            console.error("Error fetching blogs for banner:", error);
        }
    };

    const stripHtml = (html: string) => {
        if (!html) return "";
        return html.replace(/<[^>]*>?/gm, '');
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        console.log("Current Data State:", data);
    }, [data]);

    return (
        <div className="w-full flex flex-col md:flex-row md:px-16 px-4 py-8 md:py-12 gap-8 md:mt-0">
            {data && data.length > 0 ? (
                data.slice(0, 2).map((item: any, index: number) => (
                    <div key={item._id || index} className="w-full flex flex-col">
                        <img
                            className="h-[200px] md:h-[300px] w-full object-cover rounded"
                            src={
                                item.images && item.images.length > 0
                                    ? item.images[0].url
                                    : "/assets/image1.png"
                            }
                            alt={item.title || "Blog Post"}
                        />
                        <div className="h-[140px] w-full mt-2">
                            <h5 className="text-md font-extralight">
                                {typeof item.author === 'object' && item.author !== null ? item.author.fullName : (item.author || "Gautam Kumar")} - {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                            </h5>
                            <h2 onClick={() => navigate(`/blog/${item._id}`)} className="text-2xl font-bold line-clamp-1 cursor-pointer hover:text-blue-500 transition-colors hover:underline">{item.title}</h2>
                            <p className="text-md font-extralight line-clamp-2">
                                {stripHtml(item.content)}
                            </p>
                        </div>
                        <div className="flex gap items-center mt-4 text-sm">
                            <p onClick={() => navigate(`/category/${item.category._id}`)} className="text-blue-500 font-medium cursor-pointer hover:text-blue-600 transition-colors hover:underline">
                                {typeof item.category === 'object' && item.category !== null ? item.category.name : (item.category || "Docker")}
                            </p>
                            <LuDot className="text-zinc-600 dark:text-zinc-400" />
                            <IoShareSocialOutline className="text-zinc-600 dark:text-zinc-400" />
                        </div>
                    </div>
                ))
            ) : (
                <Loader className="col-span-2 flex items-center justify-center h-full w-full" />
            )}
        </div>
    );
};

export default Banner;
