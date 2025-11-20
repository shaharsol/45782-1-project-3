import User from '../models/User';

/**
 * Formats user data for API response (excludes password)
 * @param user - User model instance
 * @returns User object without password
 */
export function formatUserResponse(user: User) {
    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        roleId: user.roleId
    };
}

