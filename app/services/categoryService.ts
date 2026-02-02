import axios from "axios";

class CategoryService {
    async getCategories() {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/categories`);
        return res.data;
    }

    async getCategoryById(id: string) {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/categories/${id}`);
        return res.data;
    }
}

export default new CategoryService();
