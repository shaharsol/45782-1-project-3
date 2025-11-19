import { Sequelize } from 'sequelize-typescript';
import config from 'config';
import Role from '../models/Role';
import User from '../models/User';
import Vacation from '../models/Vacation';
import Follower from '../models/Follower';

// Create separate sequelize instance for tests using test config
const testSequelize = new Sequelize({
    ...config.get('db'),
    dialect: 'mysql',
    models: [Role, User, Vacation, Follower],
    logging: false, // Disable logging in tests
});

// Setup before all tests
beforeAll(async () => {
    // Use test database configuration
    process.env.NODE_ENV = 'test';
    
    // Sync test database (drop and recreate)
    await testSequelize.sync({ force: true });
});

// Cleanup after all tests
afterAll(async () => {
    await testSequelize.close();
});

// Cleanup after each test
afterEach(async () => {
    // Clean up test data if needed
    // This can be customized based on test requirements
});

// Export for use in tests
export { testSequelize as sequelize };

