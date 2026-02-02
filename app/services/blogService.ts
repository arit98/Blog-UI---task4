import axios from "axios";

class BlogService {
    private getAuthHeader() {
        if (typeof window === 'undefined') return {};
        const token = localStorage.getItem("token");
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    async getBlogs() {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/blogs`);
        return res.data;
    }

    async createBlog(blogData: FormData) {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/blogs`, blogData, {
            headers: {
                ...this.getAuthHeader(),
                "Content-Type": "multipart/form-data",
            },
        });
        return res.data;
    }

    async getBlogById(id: string) {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/blogs/${id}`);
        return res.data;
    }

    async updateBlog(id: string, blogData: FormData) {
        const res = await axios.put(`${import.meta.env.VITE_API_URL}/blogs/${id}`, blogData, {
            headers: {
                ...this.getAuthHeader(),
                "Content-Type": "multipart/form-data",
            },
        });
        return res.data;
    }

    async deleteBlog(id: string) {
        const res = await axios.delete(`${import.meta.env.VITE_API_URL}/blogs/${id}`, {
            headers: {
                ...this.getAuthHeader(),
            },
        });
        return res.data;
    }
}

export default new BlogService();