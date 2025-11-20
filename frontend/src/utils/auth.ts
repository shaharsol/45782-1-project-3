import { jwtDecode } from 'jwt-decode';
import { User } from '../models/User';
import RoleEnum from '../models/RoleEnum';

interface TokenPayload {
    id: number;
    username: string;
    roleId: number;
}

export function getToken(): string | null {
    return localStorage.getItem('token');
}

export function setToken(token: string): void {
    localStorage.setItem('token', token);
}

export function removeToken(): void {
    localStorage.removeItem('token');
}

export function getCurrentUser(): User | null {
    const token = getToken();
    if (!token) return null;

    try {
        const decoded = jwtDecode<TokenPayload>(token);
        return {
            id: decoded.id,
            username: decoded.username,
            roleId: decoded.roleId,
            firstName: '',
            lastName: '',
            email: ''
        };
    } catch {
        return null;
    }
}

export function isAdmin(): boolean {
    const user = getCurrentUser();
    return user?.roleId === RoleEnum.ADMIN;
}

export function isAuthenticated(): boolean {
    return getToken() !== null;
}

