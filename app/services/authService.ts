import axios from "axios";

class AuthService {
    private getAuthHeader() {
        if (typeof window === 'undefined') return {};
        const token = localStorage.getItem("token");
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    async login(email: string, password: string) {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password });
        return res.data;
    }

    async logout() {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event("auth-change"));
        }
    }

    async register(fullName: string, username: string, email: string, password: string, avatar: string, coverImage: string) {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, { fullName, username, email, password, avatar, coverImage });
        return res.data;
    }

    async getAuthor(id: string) {
        if (!id) {
            throw new Error("Author ID is required");
        }
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/auth/${id}`);
        return res.data;
    }

    async getAllAuthors() {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/auth`);
        return res.data;
    }

    async updateProfile(id: string, data: any) {
        const res = await axios.put(`${import.meta.env.VITE_API_URL}/auth/${id}`, data, {
            headers: this.getAuthHeader()
        });
        return res.data;
    }

    async deleteAccount(id: string) {
        const res = await axios.delete(`${import.meta.env.VITE_API_URL}/auth/${id}`, {
            headers: this.getAuthHeader()
        });
        return res.data;
    }
}

export default new AuthService();