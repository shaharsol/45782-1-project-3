import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from 'config';
import { verifyToken, verifyAdmin, AuthRequest } from '../../middlewares/auth';
import RoleEnum from '../../models/RoleEnum';

// Mock config
jest.mock('config', () => ({
    get: jest.fn((key: string) => {
        if (key === 'app.jwtSecret') {
            return 'TestJwtSecretKey2025VacationsSystem';
        }
        return null;
    }),
}));

describe('Auth Middleware', () => {
    let mockRequest: Partial<AuthRequest>;
    let mockResponse: Partial<Response>;
    let mockNext: NextFunction;

    beforeEach(() => {
        mockRequest = {
            headers: {},
        };
        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        mockNext = jest.fn();
    });

    describe('verifyToken', () => {
        it('should return 401 when no token is provided', () => {
            verifyToken(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'No token provided' });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 when token is invalid', () => {
            mockRequest.headers = {
                authorization: 'Bearer invalidToken123',
            };

            verifyToken(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should call next() when token is valid', () => {
            const token = jwt.sign(
                { id: 1, username: 'testuser', roleId: RoleEnum.USER },
                'TestJwtSecretKey2025VacationsSystem',
                { expiresIn: '1h' }
            );

            mockRequest.headers = {
                authorization: `Bearer ${token}`,
            };

            verifyToken(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRequest.user).toBeDefined();
            expect(mockRequest.user?.id).toBe(1);
            expect(mockRequest.user?.username).toBe('testuser');
        });

        it('should handle token without Bearer prefix', () => {
            const token = jwt.sign(
                { id: 1, username: 'testuser', roleId: RoleEnum.USER },
                'TestJwtSecretKey2025VacationsSystem',
                { expiresIn: '1h' }
            );

            mockRequest.headers = {
                authorization: token,
            };

            verifyToken(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });
    });

    describe('verifyAdmin', () => {
        it('should return 401 when user is not authenticated', () => {
            verifyAdmin(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Authentication required' });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 403 when user is not admin', () => {
            mockRequest.user = {
                id: 1,
                username: 'testuser',
                roleId: RoleEnum.USER,
            };

            verifyAdmin(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockResponse.status).toHaveBeenCalledWith(403);
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Admin access required' });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should call next() when user is admin', () => {
            mockRequest.user = {
                id: 1,
                username: 'admin',
                roleId: RoleEnum.ADMIN,
            };

            verifyAdmin(mockRequest as AuthRequest, mockResponse as Response, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });
    });
});

