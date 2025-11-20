export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    roleId: number;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterData {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

