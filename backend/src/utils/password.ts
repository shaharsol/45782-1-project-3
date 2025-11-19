import bcrypt from 'bcryptjs';

/**
 * Checks if a user has a password set
 * @param user - User object with password field
 * @returns true if password exists and is not empty
 */
export function hasPassword(user: { password?: string | null }): boolean {
    return !!(user.password && user.password.trim().length > 0);
}

/**
 * Hashes a password using bcrypt
 * @param password - Plain text password
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
}

/**
 * Compares a plain password with a hashed password
 * @param password - Plain text password
 * @param hashedPassword - Hashed password
 * @returns true if passwords match
 */
export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
}

