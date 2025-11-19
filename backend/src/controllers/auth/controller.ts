import { NextFunction, Request, Response } from "express";
import User from "../../models/User";
import Role from "../../models/Role";
import RoleEnum from "../../models/RoleEnum";
import bcrypt from "bcryptjs";
import { generateToken } from "../../utils/jwt";
import { formatUserResponse } from "../../utils/user";

export async function register(
    req: Request, 
    res: Response, 
    next: NextFunction
) {
    try {
        const { firstName, lastName, email, username, password } = req.body;

        const existingEmail = await User.findOne({ where: { email } });
        if (existingEmail) {
            return res.status(400).json({ message: 'Email already exists. Please use a different email.' });
        }

        const existingUsername = await User.findOne({ where: { username } });
        if (existingUsername) {
            return res.status(400).json({ message: 'Username already exists. Please choose a different username.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            firstName,
            lastName,
            email,
            username,
            password: hashedPassword,
            roleId: RoleEnum.USER
        });

        await newUser.reload({ include: [Role] });

        const token = generateToken({
            id: newUser.id,
            username: newUser.username,
            roleId: newUser.roleId
        });

        res.status(201).json({
            user: formatUserResponse(newUser),
            token
        });
    } catch (e) {
        next(e);
    }
}

export async function login(
    req: Request, 
    res: Response, 
    next: NextFunction
) {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ 
            where: { username },
            include: [Role]
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const token = generateToken({
            id: user.id,
            username: user.username,
            roleId: user.roleId
        });

        res.json({
            user: formatUserResponse(user),
            token
        });
    } catch (e) {
        next(e);
    }
}

