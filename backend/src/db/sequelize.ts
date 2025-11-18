import { Sequelize } from "sequelize-typescript";
import config from 'config'
import Role from "../models/Role";
import User from "../models/User";
import Vacation from "../models/Vacation";
import Follower from "../models/Follower";

const sequelize = new Sequelize({
    ...config.get('db'),
    dialect: 'mysql',
    models: [Role, User, Vacation, Follower],
    logging: console.log
})

export default sequelize