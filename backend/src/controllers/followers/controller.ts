import { NextFunction, Response } from "express";
import Follower from "../../models/Follower";
import Vacation from "../../models/Vacation";
import { AuthRequest } from "../../middlewares/auth";
import { getIO, SocketEvents } from "../../socket/socketServer";

export async function followVacation(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const userId = req.user!.id;
        const vacationId = parseInt(req.params.vacationId);

        const vacation = await Vacation.findByPk(vacationId);
        if (!vacation) {
            return res.status(404).json({ message: 'Vacation not found' });
        }

        const existingFollow = await Follower.findOne({
            where: { userId, vacationId }
        });

        if (existingFollow) {
            return res.status(400).json({ message: 'Already following this vacation' });
        }

        await Follower.create({ userId, vacationId });

        // Get updated follower count
        const followersCount = await Follower.count({ where: { vacationId } });

        // Emit Socket.IO event to all connected clients
        const io = getIO();
        io.emit(SocketEvents.VACATION_LIKE_UPDATE, {
            vacationId,
            followersCount,
            action: 'followed'
        });

        res.status(201).json({ message: 'Successfully followed vacation', followersCount });
    } catch (e) {
        next(e);
    }
}

export async function unfollowVacation(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const userId = req.user!.id;
        const vacationId = parseInt(req.params.vacationId);

        const follower = await Follower.findOne({
            where: { userId, vacationId }
        });

        if (!follower) {
            return res.status(404).json({ message: 'Not following this vacation' });
        }

        await follower.destroy();

        // Get updated follower count
        const followersCount = await Follower.count({ where: { vacationId } });

        // Emit Socket.IO event to all connected clients
        const io = getIO();
        io.emit(SocketEvents.VACATION_LIKE_UPDATE, {
            vacationId,
            followersCount,
            action: 'unfollowed'
        });

        res.status(200).json({ message: 'Successfully unfollowed vacation', followersCount });
    } catch (e) {
        next(e);
    }
}

