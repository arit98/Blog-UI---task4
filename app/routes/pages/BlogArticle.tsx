import { useEffect, useState } from "react";
import { CgLock } from "react-icons/cg";
import { useParams } from "react-router";
import BlogService from "~/services/blogService";

const BlogArticle = () => {
  const [articleData, setArticleData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { _id } = useParams();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await BlogService.getBlogById(_id as string);
      console.log("API Response Data:", res.data);
      setArticleData(res.data);
    } catch (error) {
      console.error("Failed to load blog article:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [_id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading article...</div>
      </div>
    );
  }

  if (!articleData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Article not found.</div>
      </div>
    );
  }

  const authorName = typeof articleData.author === 'object' ? articleData.author.fullName : (articleData.author || "Anonymous");
  const categoryName = typeof articleData.category === 'object' ? articleData.category.name : (articleData.category || "General");
  const publishDate = articleData.createdAt ? new Date(articleData.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }) : "Recent";

  const readTime = articleData.readTime || `${Math.ceil((articleData.content?.length || 0) / 1000) || 1} min read`;

  return (
    <article className="min-h-screen bg-background">
      <style dangerouslySetInnerHTML={{
        __html: `
        .article-content {
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        .article-content p:first-of-type::first-letter {
          float: left;
          font-size: 4.5rem;
          line-height: 1;
          font-weight: 700;
          margin-right: 1rem;
          margin-top: 0.5rem;
          color: #3b82f6;
          font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif;
        }
        .article-content h1, .article-content h2, .article-content h3, .article-content h4 {
          font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif;
          font-weight: 700;
          color: white;
          margin-top: 3rem;
          margin-bottom: 1.5rem;
        }
        .article-content blockquote {
          border-left: 2px solid #3b82f6 !important;
          background: transparent !important;
          padding-left: 2rem !important;
          font-style: italic !important;
          margin: 3rem 0 !important;
        }
        .article-content blockquote p {
          font-size: 1.5rem !important;
          line-height: 1.6 !important;
          color: #e4e4e7 !important;
        }
      `}} />

      <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none' />
      <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none' />

      {/* Hero Styling */}
      <header className="pt-32 pb-12 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block text-sm font-semibold text-blue-500 uppercase tracking-widest mb-6">
            {categoryName}
          </span>

          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold leading-tight mb-8 text-white tracking-tight font-serif">
            {articleData.title}
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed mb-12 max-w-2xl mx-auto">
            {articleData.subtitle || "A thoughtful exploration of ideas and experiences."}
          </p>

          {/* Author Information */}
          <div className="flex items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
              {authorName.charAt(0)}
            </div>
            <div className="text-left">
              <p className="font-semibold text-foreground text-lg">{authorName}</p>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>{publishDate}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <CgLock className="w-4 h-4" />
                  {readTime}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Image */}
      <figure className="max-w-5xl mx-auto px-6 mb-20 relative">
        <div className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full -z-10 transform scale-75" />
        {articleData.imageCaption && (
          <figcaption className="text-center text-xl text-muted-foreground mt-6 italic">
            {articleData.imageCaption}
          </figcaption>
        )}
      </figure>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 pb-32">
        <div className="prose prose-invert prose-blue max-w-none">
          <div
            className="article-content text-lg md:text-xl text-zinc-300 leading-relaxed space-y-6"
            dangerouslySetInnerHTML={{ __html: articleData.content }}
          />

          {articleData.quote && (
            <blockquote className="my-16 border-l-2 border-blue-500 pl-8 py-2 bg-transparent">
              <p className="text-2xl md:text-3xl font-medium italic text-zinc-200 mb-4 leading-relaxed">
                "{articleData.quote}"
              </p>
              {articleData.quoteAuthor && (
                <footer className="text-lg text-blue-500 font-medium">— {articleData.quoteAuthor}</footer>
              )}
            </blockquote>
          )}
        </div>

        {/* Author Biuo */}
        <div className="mt-24 p-8 bg-zinc-900/50 rounded-3xl border border-white/5 backdrop-blur-sm flex flex-col sm:flex-row items-center sm:items-start gap-8">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-blue-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-500/20">
            {authorName.charAt(0)}
          </div>
          <div className="text-center sm:text-left">
            <p className="text-blue-500 font-mono text-sm uppercase tracking-widest mb-1">Written by</p>
            <h3 className="text-2xl font-bold mb-3">{authorName}</h3>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {typeof articleData.author === 'object' && articleData.author.bio ? articleData.author.bio :
                `${authorName} is a passionate storyteller exploring the intersections of life, technology, and creativity.`}
            </p>
          </div>
        </div>
      </div>
    </article>

  );
};

export default BlogArticle;
