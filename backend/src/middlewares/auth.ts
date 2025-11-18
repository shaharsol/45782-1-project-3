import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "config";
import RoleEnum from "../models/RoleEnum";

export interface AuthRequest extends Request {
    user?: {
        id: number;
        username: string;
        roleId: number;
    }
}

export function verifyToken(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

    try {
        const decoded = jwt.verify(token, config.get('app.jwtSecret')) as any;
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

export function verifyAdmin(req: AuthRequest, res: Response, next: NextFunction) {
    if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    if (req.user.roleId !== RoleEnum.ADMIN) {
        return res.status(403).json({ message: 'Admin access required' });
    }

    next();
}

