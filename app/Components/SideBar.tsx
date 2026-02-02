import React, { useEffect, useState } from "react";
import { BsCodeSlash } from "react-icons/bs";
import { FaHandshakeSimple } from "react-icons/fa6";
import { ImLocation2 } from "react-icons/im";
import CategoryService from "~/services/categoryService";
import AuthService from "~/services/authService";
import { MdArrowForward, MdArrowOutward } from "react-icons/md";
import { useNavigate } from "react-router";

const SideBar = () => {
  const [data, setData] = useState<any[]>([]);
  const [author, setAuthor] = useState<any[]>([]);

  const navigate = useNavigate();

  const loadData = async () => {
    const res = await CategoryService.getCategories();
    console.log("API Response Data:", res.data);
    setData(res.data);
  };

  const loadAuthor = async () => {
    const res = await AuthService.getAllAuthors();
    console.log("API Response Data:", res.data);
    setAuthor(res.data);
  };

  useEffect(() => {
    loadData();
    loadAuthor();
  }, []);

  useEffect(() => {
    console.log("Current Data State:", data);
  }, [data]);
  return (
    <div className="w-full h-auto md:max-w-md flex flex-col items-start space-y-8 py-8 md:py-0">
      <p className="text-lg font-md">Topics on the rise</p>
      <div className="w-full md:max-w-[350px] flex flex-wrap gap-3 items-center">
        {data.slice(10, 17).map((category, index) => {
          return (
            <div
              onClick={() => navigate(`/category/${category._id}`)}
              className="text-sm font-medium bg-gray-100 dark:bg-[#2c2c2c] text-zinc-900 dark:text-white rounded-full px-4 py-2 flex items-center gap-1 cursor-pointer hover:bg-gray-200 hover:text-gray-900 transition-all duration-300 ease-in-out"
              key={index}
            >
              <p className="">{category.name}</p>
              <MdArrowOutward />
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <p className="text-sm">Explorer more topic</p>
        <MdArrowForward
          onClick={() => navigate("/topics")}
          className="text-blue-500 cursor-pointer hover:translate-x-0.5 transition-all duration-300 ease-in-out"
        />
      </div>

      <div className="w-full md:max-w-[350px] h-auto bg-gradient-to-r from-[#171F2D] to-[#2C1822] rounded-lg p-6 flex flex-col gap-4">
        <p className="text-2xl font-md">Together we build better</p>
        <p className="text-sm font-light">
          Add features or sponsor to support sustainable growth and community
          impact.
        </p>
        <div className="w-full flex md:flex-row flex-col items-center md:gap-2 gap-4 justify-between">
          <button className="w-full border-2 border-blue-500 text-blue-500 dark:text-white px-4 py-2 rounded-full flex items-center justify-center gap-2 hover:bg-blue-500 hover:text-white hover:opacity-70 transition-all duration-300 ease-in-out cursor-pointer">
            <p>Add Features</p>
            <BsCodeSlash className="text-2xl text-blue-700" />
          </button>
          <button className="w-full border-2 border-red-400 text-red-500 dark:text-white px-4 py-2 rounded-full flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white hover:opacity-70 transition-all duration-300 ease-in-out cursor-pointer">
            <p>Sponsor</p>
            <FaHandshakeSimple className="text-2xl text-red-400" />
          </button>
        </div>
      </div>

      <div className="w-full md:max-w-[350px] flex flex-col gap-4">
        <p className="text-lg font-md">Authors making headlines</p>
        <div className="flex flex-col gap-8">
          {author.map((item, index) => {
            return (
              <div
                onClick={() => navigate(`/profile/${item._id}`)}
                className="w-full h-auto rounded flex gap-1 cursor-pointer transition-all duration-300 ease-in-out"
                key={index}
              >
                <div className="w-[20%] h-full">
                  <img
                    className="w-[50px] h-[50px] object-cover rounded-full"
                    src={item.avatar}
                    alt=""
                  />
                </div>
                <div className="w-[90%] h-full flex flex-col items-start gap-2">
                  <p className="text-md font-md cursor-pointer hover:text-blue-500 hover:underline transition-all duration-300 ease-in-out">
                    {item.fullName}
                  </p>
                  <p className="text-sm font-light line-clamp-2">
                    {item.bio || "Bio Not Found"}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-light">
                      <span className="font-medium">0</span> Followers
                    </p>
                    <div className="flex items-center gap-1">
                      <ImLocation2 className="text-zinc-500 dark:text-white text-sm" />
                      <p className="text-sm font-light">
                        {item.location || "Location Not Found"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SideBar;
