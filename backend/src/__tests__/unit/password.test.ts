import { hasPassword, hashPassword, comparePassword } from '../../utils/password';

describe('Password Utilities', () => {
    describe('hasPassword', () => {
        it('should return true when user has a password', () => {
            const user = { password: 'hashedPassword123' };
            expect(hasPassword(user)).toBe(true);
        });

        it('should return false when user has no password', () => {
            const user = { password: null };
            expect(hasPassword(user)).toBe(false);
        });

        it('should return false when user has empty password', () => {
            const user = { password: '' };
            expect(hasPassword(user)).toBe(false);
        });

        it('should return false when user has whitespace-only password', () => {
            const user = { password: '   ' };
            expect(hasPassword(user)).toBe(false);
        });

        it('should return false when password field is undefined', () => {
            const user = {};
            expect(hasPassword(user)).toBe(false);
        });
    });

    describe('hashPassword', () => {
        it('should hash a password', async () => {
            const password = 'testPassword123';
            const hashed = await hashPassword(password);
            
            expect(hashed).toBeDefined();
            expect(hashed).not.toBe(password);
            expect(hashed.length).toBeGreaterThan(0);
        });

        it('should produce different hashes for the same password', async () => {
            const password = 'testPassword123';
            const hash1 = await hashPassword(password);
            const hash2 = await hashPassword(password);
            
            // bcrypt produces different hashes each time (due to salt)
            expect(hash1).not.toBe(hash2);
        });
    });

    describe('comparePassword', () => {
        it('should return true for matching password', async () => {
            const password = 'testPassword123';
            const hashed = await hashPassword(password);
            
            const result = await comparePassword(password, hashed);
            expect(result).toBe(true);
        });

        it('should return false for non-matching password', async () => {
            const password = 'testPassword123';
            const wrongPassword = 'wrongPassword';
            const hashed = await hashPassword(password);
            
            const result = await comparePassword(wrongPassword, hashed);
            expect(result).toBe(false);
        });
    });
});

