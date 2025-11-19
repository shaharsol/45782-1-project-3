import jwt from 'jsonwebtoken';
import config from 'config';

export interface TokenPayload {
    id: number;
    username: string;
    roleId: number;
}

/**
 * Generates a JWT token for a user
 * @param payload - User data to encode in token
 * @returns JWT token string
 */
export function generateToken(payload: TokenPayload): string {
    return jwt.sign(
        payload,
        config.get('app.jwtSecret'),
        { expiresIn: '3h' }
    );
}

