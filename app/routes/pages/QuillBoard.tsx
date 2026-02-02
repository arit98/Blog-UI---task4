import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import 'react-quill/dist/quill.snow.css';
import { CgLock } from 'react-icons/cg';
import { BiSave } from 'react-icons/bi';
import Loader from '~/Components/Loader';
import { Link, useParams } from 'react-router';
import BlogService from '~/services/blogService';
import CategoryService from '~/services/categoryService';
import { showCustomToast } from '~/utils/toast';

const QuillBoard = () => {
  const { _id } = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<any>(null);
  const [category, setCategory] = useState('');
  const [user, setUser] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const initializingRef = useRef(false);
  const [categories, setCategories] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const res = await CategoryService.getCategories();
      console.log("API Categories Response:", res.data);
      setCategories(res.data || []);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    if (_id) {
      const fetchBlog = async () => {
        try {
          const res = await BlogService.getBlogById(_id);
          const blog = res.data;
          setTitle(blog.title);
          setContent(blog.content);
          setCategory(typeof blog.category === 'object' ? blog.category._id : blog.category);

          if (quillRef.current) {
            quillRef.current.root.innerHTML = blog.content;
          }
        } catch (error) {
          console.error("Failed to fetch blog for editing:", error);
        }
      };
      fetchBlog();
    }
  }, [_id, isInitialized]);

  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      [{ size: ['small', false, 'large', 'huge'] }],
      [{ font: [] }],
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link', 'image'],
      ['clean']
    ],
  }), []);

  const formats = useMemo(() => [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'blockquote', 'code-block',
    'list', 'bullet',
    'link', 'image',
    'size', 'font'
  ], []);

  useEffect(() => {
    if (typeof window !== 'undefined' && editorRef.current && !isInitialized && !initializingRef.current) {
      const initQuill = async () => {
        try {
          initializingRef.current = true;
          const { default: Quill } = await import('quill');

          if (!editorRef.current) return;

          quillRef.current = new Quill(editorRef.current, {
            theme: 'snow',
            modules: modules,
            formats: formats,
            placeholder: 'Start writing your story...',
          });

          quillRef.current.on('text-change', () => {
            setContent(quillRef.current.root.innerHTML);
          });

          setIsInitialized(true);
        } catch (error) {
          console.error('Failed to initialize Quill:', error);
        } finally {
          initializingRef.current = false;
        }
      };

      initQuill();
    }
  }, [modules, formats, isInitialized]);

  const wordCount = useCallback(() => {
    const text = content.replace(/<[^>]*>/g, '').trim();
    if (!text) return 0;
    return text.split(/\s+/).filter(word => word.length > 0).length;
  }, [content]);

  const readingTime = useCallback(() => {
    const words = wordCount();
    const minutes = Math.ceil(words / 200);
    return minutes;
  }, [wordCount]);

  const handleSave = () => {
    localStorage.setItem('blog', JSON.stringify({ title, content }));
    setLastSaved(new Date());
  };

  const extractFirstImage = (html: string) => {
    const div = document.createElement('div');
    div.innerHTML = html;
    const img = div.querySelector('img');
    return img ? img.src : null;
  };

  const dataURLtoFile = (dataurl: string, filename: string) => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handlePublish = async () => {
    if (!title || !content || !category) {
      showCustomToast("Please fill in all required fields (title, content, and category).", 'error');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('category', category);

    const firstImageSrc = extractFirstImage(content);
    if (firstImageSrc) {
      if (firstImageSrc.startsWith('data:')) {
        const file = dataURLtoFile(firstImageSrc, 'cover-image.png');
        formData.append('file', file);
      } else if (firstImageSrc.startsWith('http')) {
        console.log("First image is already a URL:", firstImageSrc);
      }
    }

    console.log("Publishing Blog with Data:");
    for (const [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    try {
      if (_id) {
        const res = await BlogService.updateBlog(_id, formData);
        console.log("Update success:", res);
        showCustomToast("Blog updated successfully!", 'success');
      } else {
        const res = await BlogService.createBlog(formData);
        console.log("Publish success:", res);
        showCustomToast("Blog published successfully!", 'success');
      }
      setLastSaved(new Date());
    } catch (error: any) {
      console.error("Operation failed:", error.response?.data || error.message);
      showCustomToast(`Failed to ${_id ? 'update' : 'publish'} blog.`, 'error');
    }
  };

  return (
    <div className="w-full h-full md:p-0 p-4">
      <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none' />
      <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full pointer-events-none' />

      {/* Editor */}
      <main className="w-full max-w-7xl mx-auto rounded-2xl border border-border p-6 mt-12">
        <div className="flex flex-col gap-4 mb-6">
          <input
            type="text"
            placeholder="Blog Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border-b border-white/20 outline-none text-zinc-900 dark:text-white text-3xl font-bold py-2 bg-transparent"
          />

          <div className="flex flex-col md:flex-row gap-4 items-center">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="">Select Category</option>
              {categories && categories.map((cat: any) => (
                <option key={cat._id || cat.id} value={cat._id || cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <div className="flex md:flex-row flex-col items-center justify-end gap-4 w-full">
              <div className="flex items-center gap-4">
                {lastSaved && (
                  <div className="save-indicator flex items-center gap-2">
                    <CgLock className="w-4 h-4" />
                    <span>Saved {lastSaved.toLocaleTimeString()}</span>
                  </div>
                )}
              </div>
              <button
                onClick={handleSave}
                className=" w-full border border-blue-500 px-4 py-2 rounded-lg flex items-center justify-center gap-2 cursor-pointer text-blue-500"
              >
                <BiSave className="w-4 h-4" />
                Save draft
              </button>

              <button
                onClick={handlePublish}
                className="w-full border border-blue-500 bg-blue-500 text-white px-4 py-2 rounded-lg cursor-pointer"
              >
                {_id ? 'Update' : 'Publish'}
              </button>
            </div>
          </div>
        </div>

        <div className="quill-editor relative">
          <div
            ref={editorRef}
            className="min-h-[300px] border border-white/20 rounded-b-xl text-white [&_.ql-editor]:min-h-[300px]"
          />
          {!isInitialized && (
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none bg-[#0a0a0a]/50 backdrop-blur-sm rounded-b-xl">
              <Loader className="w-12 h-12" />
            </div>
          )}
        </div>

        {/* Footer Stats */}
        <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
          <div className="word-count">
            {wordCount()} words · {readingTime()} min read
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuillBoard;
