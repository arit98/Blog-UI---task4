import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import CategoryService from '~/services/categoryService';

const Topics = () => {
  const [data, setData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const res = await CategoryService.getCategories();
      if (res && res.data) {
        const sorted = res.data.sort((a: any, b: any) => a.name.localeCompare(b.name));
        setData(sorted);
        setFilteredData(sorted);
      }

    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLetter) {
      const filtered = data.filter(cat => cat.name.toUpperCase().startsWith(selectedLetter));
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  }, [selectedLetter, data]);


  const alphabets = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <div className="min-h-screen bg-black text-white w-full flex flex-col items-center py-16 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Explore Topics</h1>
        <p className="text-gray-400 text-lg">
          Explore wide variety of topics, from Business, Sports, Technology and much more.
        </p>
      </div>

      {/* A-Z */}
      <div className="flex flex-wrap justify-center gap-3 mb-16 max-w-4xl">
        {alphabets.map((letter) => (
          <button
            key={letter}
            onClick={() => setSelectedLetter(selectedLetter === letter ? null : letter)}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 cursor-pointer
              ${selectedLetter === letter
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'bg-zinc-800/50 text-gray-400 hover:bg-zinc-800 hover:text-white border border-transparent hover:border-zinc-700'
              }
            `}
          >
            {letter}
          </button>
        ))}
        <button
          onClick={() => setSelectedLetter(null)}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 cursor-pointer
              ${selectedLetter === null
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
              : 'bg-zinc-800/50 text-gray-400 hover:bg-zinc-800 hover:text-white border border-transparent hover:border-zinc-700'
            }
            `}
        >
          All
        </button>
      </div>

      {/* Categories */}
      <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
        {filteredData.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12">
            No topics found starting with "{selectedLetter}"
          </div>
        )}

        <div className="col-span-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredData.map((category, index) => (
              <div key={index} className="flex flex-col gap-2 group">
                <div
                  onClick={() => navigate(`/category/${category._id}`)}
                  className="cursor-pointer"
                >
                  <h3 className="text-xl font-semibold text-gray-200 group-hover:text-blue-500 transition-colors">
                    {category.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topics;