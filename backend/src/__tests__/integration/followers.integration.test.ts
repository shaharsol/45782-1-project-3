import request from 'supertest';
import express, { json } from 'express';
import cors from 'cors';
import followersRouter from '../../routers/followers';
import authRouter from '../../routers/auth';
import { sequelize } from '../setup';
import User from '../../models/User';
import Vacation from '../../models/Vacation';
import Follower from '../../models/Follower';
import RoleEnum from '../../models/RoleEnum';
import bcrypt from 'bcryptjs';

// Create test app
const app = express();
app.use(cors());
app.use(json());
app.use('/auth', authRouter);
app.use('/followers', followersRouter);

describe('Followers Integration Tests', () => {
    let userToken: string;
    let adminToken: string;
    let testVacation: Vacation;
    let testUser: User;

    beforeAll(async () => {
        await sequelize.sync({ force: true });

        // Create test users
        const userPassword = await bcrypt.hash('password123', 10);
        const adminPassword = await bcrypt.hash('password123', 10);

        testUser = await User.create({
            firstName: 'Test',
            lastName: 'User',
            email: 'user@test.com',
            username: 'testuser',
            password: userPassword,
            roleId: RoleEnum.USER,
        });

        const admin = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@test.com',
            username: 'admin',
            password: adminPassword,
            roleId: RoleEnum.ADMIN,
        });

        // Login to get tokens
        const userLogin = await request(app)
            .post('/auth/login')
            .send({ username: 'testuser', password: 'password123' });
        userToken = userLogin.body.token;

        const adminLogin = await request(app)
            .post('/auth/login')
            .send({ username: 'admin', password: 'password123' });
        adminToken = adminLogin.body.token;

        // Create test vacation
        testVacation = await Vacation.create({
            destination: 'Test Destination',
            description: 'Test description for vacation',
            startDate: new Date('2025-12-01'),
            endDate: new Date('2025-12-07'),
            price: 1000,
        });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('POST /followers/:vacationId', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .post(`/followers/${testVacation.id}`);

            expect(response.status).toBe(401);
        });

        it('should return 404 when vacation does not exist', async () => {
            const response = await request(app)
                .post('/followers/99999')
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(404);
        });

        it('should return 400 when already following', async () => {
            // First follow
            await request(app)
                .post(`/followers/${testVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`);

            // Try to follow again
            const response = await request(app)
                .post(`/followers/${testVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('Already following');
        });

        it('should return 201 and follow vacation when valid', async () => {
            // Create new vacation
            const newVacation = await Vacation.create({
                destination: 'New Destination',
                description: 'New vacation description',
                startDate: new Date('2025-12-15'),
                endDate: new Date('2025-12-22'),
                price: 2000,
            });

            const response = await request(app)
                .post(`/followers/${newVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(201);
            expect(response.body.message).toContain('Successfully followed');
            expect(response.body.followersCount).toBe(1);
        });
    });

    describe('DELETE /followers/:vacationId', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .delete(`/followers/${testVacation.id}`);

            expect(response.status).toBe(401);
        });

        it('should return 404 when not following', async () => {
            const newVacation = await Vacation.create({
                destination: 'Unfollowed Destination',
                description: 'Not following this',
                startDate: new Date('2025-12-15'),
                endDate: new Date('2025-12-22'),
                price: 2000,
            });

            const response = await request(app)
                .delete(`/followers/${newVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(404);
            expect(response.body.message).toContain('Not following');
        });

        it('should return 200 and unfollow vacation when valid', async () => {
            // Create and follow vacation
            const newVacation = await Vacation.create({
                destination: 'To Unfollow',
                description: 'Will unfollow this',
                startDate: new Date('2025-12-15'),
                endDate: new Date('2025-12-22'),
                price: 2000,
            });

            await Follower.create({
                userId: testUser.id,
                vacationId: newVacation.id,
            });

            const response = await request(app)
                .delete(`/followers/${newVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(200);
            expect(response.body.message).toContain('Successfully unfollowed');
            expect(response.body.followersCount).toBe(0);
        });
    });
});

