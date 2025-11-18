import axios from "axios";
import { AuthResponse, LoginCredentials, RegisterData } from "../models/User";

class AuthService {
    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await axios.post<AuthResponse>(
            `${import.meta.env.VITE_REST_SERVER_URL}/auth/register`,
            data
        );
        return response.data;
    }

    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const response = await axios.post<AuthResponse>(
            `${import.meta.env.VITE_REST_SERVER_URL}/auth/login`,
            credentials
        );
        return response.data;
    }
}

export default new AuthService();

