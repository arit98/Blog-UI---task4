import React, { useEffect, useState } from "react";
import Blogs from "../../Components/Blogs";
import SideBar from "~/Components/SideBar";
import BlogService from "~/services/blogService";

const BlogList = () => {
  const [data, setData] = useState<any[]>([]);

  const loadData = async () => {
    const res = await BlogService.getBlogs();
    console.log("API Response Data:", res.data);
    setData(res.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    console.log("Current Data State:", data);
  }, [data]);
  return (
    <div className="w-full h-auto flex flex-col md:flex-row items-start justify-between md:mt-24 mt-8 px-4 md:px-16 gap-8">
      <div className="w-full flex flex-col items-start gap-4">
      <p className="text-lg font-md md:pl-8 pl-4">Recent Blogs</p>
        {data && data.length > 0 ? (
          data.slice(1).map((item: any, index: number) => {
            return <Blogs key={item._id || index} blog={item} index={index} />;
          })
        ) : (
          <p className="text-gray-500 pl-8">No blogs found.</p>
        )}
      </div>
      <SideBar />
    </div>
  );
};

export default BlogList;
