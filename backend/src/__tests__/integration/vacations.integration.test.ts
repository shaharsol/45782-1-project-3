import request from 'supertest';
import express, { json } from 'express';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import vacationsRouter from '../../routers/vacations';
import authRouter from '../../routers/auth';
import { sequelize } from '../setup';
import User from '../../models/User';
import Vacation from '../../models/Vacation';
import Role from '../../models/Role';
import RoleEnum from '../../models/RoleEnum';
import bcrypt from 'bcryptjs';

// Create test app
const app = express();
app.use(cors());
app.use(json());
app.use(fileUpload());
app.use('/auth', authRouter);
app.use('/vacations', vacationsRouter);

describe('Vacations Integration Tests', () => {
    let userToken: string;
    let adminToken: string;
    let testVacation: Vacation;

    beforeAll(async () => {
        await sequelize.sync({ force: true });

        // Create test users
        const userPassword = await bcrypt.hash('password123', 10);
        const adminPassword = await bcrypt.hash('password123', 10);

        const user = await User.create({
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

    describe('GET /vacations', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .get('/vacations');

            expect(response.status).toBe(401);
        });

        it('should return 200 and list vacations when authenticated', async () => {
            const response = await request(app)
                .get('/vacations')
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });
    });

    describe('POST /vacations', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .post('/vacations')
                .send({
                    destination: 'New Destination',
                    description: 'New vacation description',
                    startDate: '2025-12-01',
                    endDate: '2025-12-07',
                    price: 1500,
                });

            expect(response.status).toBe(401);
        });

        it('should return 403 when user is not admin', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    destination: 'New Destination',
                    description: 'New vacation description',
                    startDate: '2025-12-01',
                    endDate: '2025-12-07',
                    price: 1500,
                });

            expect(response.status).toBe(403);
        });

        it('should return 422 when destination is missing', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    description: 'New vacation description',
                    startDate: '2025-12-01',
                    endDate: '2025-12-07',
                    price: 1500,
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when description is too short', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'New Destination',
                    description: 'Short',
                    startDate: '2025-12-01',
                    endDate: '2025-12-07',
                    price: 1500,
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when start date is in the past', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'New Destination',
                    description: 'New vacation description',
                    startDate: '2020-01-01',
                    endDate: '2025-12-07',
                    price: 1500,
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when end date is before start date', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'New Destination',
                    description: 'New vacation description',
                    startDate: '2025-12-07',
                    endDate: '2025-12-01',
                    price: 1500,
                });

            expect(response.status).toBe(422);
        });

        it('should return 422 when price is negative', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'New Destination',
                    description: 'New vacation description',
                    startDate: '2025-12-01',
                    endDate: '2025-12-07',
                    price: -100,
                });

            expect(response.status).toBe(422);
        });

        it('should return 201 and create vacation when all data is valid', async () => {
            const response = await request(app)
                .post('/vacations')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'Paris, France',
                    description: 'Beautiful vacation in the city of lights',
                    startDate: '2025-12-15',
                    endDate: '2025-12-22',
                    price: 2500,
                });

            expect(response.status).toBe(201);
            expect(response.body.destination).toBe('Paris, France');
            expect(response.body.price).toBe(2500);
        });
    });

    describe('PUT /vacations/:id', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .put(`/vacations/${testVacation.id}`)
                .send({
                    destination: 'Updated Destination',
                });

            expect(response.status).toBe(401);
        });

        it('should return 403 when user is not admin', async () => {
            const response = await request(app)
                .put(`/vacations/${testVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    destination: 'Updated Destination',
                });

            expect(response.status).toBe(403);
        });

        it('should return 404 when vacation does not exist', async () => {
            const response = await request(app)
                .put('/vacations/99999')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'Updated Destination',
                });

            expect(response.status).toBe(404);
        });

        it('should return 422 when end date is before start date', async () => {
            const response = await request(app)
                .put(`/vacations/${testVacation.id}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    startDate: '2025-12-10',
                    endDate: '2025-12-05',
                });

            expect(response.status).toBe(422);
        });

        it('should return 200 and update vacation when data is valid', async () => {
            const response = await request(app)
                .put(`/vacations/${testVacation.id}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    destination: 'Updated Test Destination',
                    price: 1200,
                });

            expect(response.status).toBe(200);
            expect(response.body.destination).toBe('Updated Test Destination');
            expect(response.body.price).toBe(1200);
        });
    });

    describe('DELETE /vacations/:id', () => {
        it('should return 401 when no token is provided', async () => {
            const response = await request(app)
                .delete(`/vacations/${testVacation.id}`);

            expect(response.status).toBe(401);
        });

        it('should return 403 when user is not admin', async () => {
            const newVacation = await Vacation.create({
                destination: 'To Delete',
                description: 'This will be deleted',
                startDate: new Date('2025-12-01'),
                endDate: new Date('2025-12-07'),
                price: 1000,
            });

            const response = await request(app)
                .delete(`/vacations/${newVacation.id}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(403);
        });

        it('should return 404 when vacation does not exist', async () => {
            const response = await request(app)
                .delete('/vacations/99999')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(404);
        });

        it('should return 204 and delete vacation when admin', async () => {
            const newVacation = await Vacation.create({
                destination: 'To Delete',
                description: 'This will be deleted',
                startDate: new Date('2025-12-01'),
                endDate: new Date('2025-12-07'),
                price: 1000,
            });

            const response = await request(app)
                .delete(`/vacations/${newVacation.id}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(204);
        });
    });
});

