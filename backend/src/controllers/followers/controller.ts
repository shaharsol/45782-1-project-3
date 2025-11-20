import { NextFunction, Response } from "express";
import Follower from "../../models/Follower";
import { AuthRequest } from "../../middlewares/auth";
import { findVacationOrFail } from "../../utils/vacation";
import { emitVacationLikeUpdate } from "../../utils/socket";

export async function followVacation(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const userId = req.user!.id;
        const vacationId = parseInt(req.params.vacationId);

        await findVacationOrFail(vacationId);

        const existingFollow = await Follower.findOne({
            where: { userId, vacationId }
        });

        if (existingFollow) {
            return res.status(400).json({ message: 'Already following this vacation' });
        }

        await Follower.create({ userId, vacationId });
        await emitVacationLikeUpdate(vacationId, 'followed');

        const followersCount = await Follower.count({ where: { vacationId } });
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
        await emitVacationLikeUpdate(vacationId, 'unfollowed');

        const followersCount = await Follower.count({ where: { vacationId } });
        res.status(200).json({ message: 'Successfully unfollowed vacation', followersCount });
    } catch (e) {
        next(e);
    }
}

