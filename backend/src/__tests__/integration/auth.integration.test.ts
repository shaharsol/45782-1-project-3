import request from 'supertest';
import express, { json } from 'express';
import cors from 'cors';
import authRouter from '../../routers/auth';
import { verifyToken } from '../../middlewares/auth';
import { sequelize } from '../setup';
import User from '../../models/User';
import Role from '../../models/Role';
import RoleEnum from '../../models/RoleEnum';
import bcrypt from 'bcryptjs';

// Create test app
const app = express();
app.use(cors());
app.use(json());
app.use('/auth', authRouter);
app.get('/protected', verifyToken, (req, res) => {
    res.json({ message: 'Protected route accessed', user: (req as any).user });
});

describe('Auth Integration Tests', () => {
    let testUser: User;
    let testToken: string;

    beforeAll(async () => {
        // Sync database
        await sequelize.sync({ force: true });

        // Create test user
        const hashedPassword = await bcrypt.hash('testPassword123', 10);
        testUser = await User.create({
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            username: 'testuser',
            password: hashedPassword,
            roleId: RoleEnum.USER,
        });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('POST /auth/register', () => {
        it('should return 422 when email is missing', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    username: 'johndoe',
                    password: 'password123',
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when username is missing', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john@example.com',
                    password: 'password123',
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when password is too short', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john@example.com',
                    username: 'johndoe',
                    password: '123',
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when email is invalid', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'invalid-email',
                    username: 'johndoe',
                    password: 'password123',
                });

            expect(response.status).toBe(422);
        });

        it('should return 400 when email already exists', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'test@example.com',
                    username: 'newuser',
                    password: 'password123',
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('Email already exists');
        });

        it('should return 400 when username already exists', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'new@example.com',
                    username: 'testuser',
                    password: 'password123',
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('Username already exists');
        });

        it('should return 201 and create user when all data is valid', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    firstName: 'New',
                    lastName: 'User',
                    email: 'newuser@example.com',
                    username: 'newuser',
                    password: 'password123',
                });

            expect(response.status).toBe(201);
            expect(response.body.user).toBeDefined();
            expect(response.body.token).toBeDefined();
            expect(response.body.user.username).toBe('newuser');
        });
    });

    describe('POST /auth/login', () => {
        it('should return 422 when username is missing', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    password: 'testPassword123',
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when password is missing', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    username: 'testuser',
                });

            expect(response.status).toBe(422);
        });

        it('should return 401 when username is incorrect', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    username: 'wronguser',
                    password: 'testPassword123',
                });

            expect(response.status).toBe(401);
            expect(response.body.message).toContain('Invalid username or password');
        });

        it('should return 401 when password is incorrect', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'wrongPassword',
                });

            expect(response.status).toBe(401);
            expect(response.body.message).toContain('Invalid username or password');
        });

        it('should return 200 and return token when credentials are correct', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'testPassword123',
                });

            expect(response.status).toBe(200);
            expect(response.body.user).toBeDefined();
            expect(response.body.token).toBeDefined();
            expect(response.body.user.username).toBe('testuser');
            testToken = response.body.token;
        });
    });

    describe('Protected Routes', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .get('/protected');

            expect(response.status).toBe(401);
            expect(response.body.message).toBe('No token provided');
        });

        it('should return 401 when token is invalid', async () => {
            const response = await request(app)
                .get('/protected')
                .set('Authorization', 'Bearer invalidToken123');

            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Invalid or expired token');
        });

        it('should return 200 when valid token is provided', async () => {
            const response = await request(app)
                .get('/protected')
                .set('Authorization', `Bearer ${testToken}`);

            expect(response.status).toBe(200);
            expect(response.body.user).toBeDefined();
            expect(response.body.message).toBe('Protected route accessed');
        });
    });
});

