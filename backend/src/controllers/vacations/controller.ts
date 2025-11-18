import { NextFunction, Response } from "express";
import Vacation from "../../models/Vacation";
import Follower from "../../models/Follower";
import { AuthRequest } from "../../middlewares/auth";
import { deleteImageFromS3 } from "../../services/s3";

export async function getAllVacations(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const userId = req.user?.id;

        const vacations = await Vacation.findAll({
            order: [['startDate', 'ASC']]
        });

        const followers = await Follower.findAll();

        // Optimize: Create a Map for O(1) lookups instead of O(n) filter per vacation
        const followersByVacation = new Map<number, Set<number>>();
        
        followers.forEach(follower => {
            if (!followersByVacation.has(follower.vacationId)) {
                followersByVacation.set(follower.vacationId, new Set());
            }
            followersByVacation.get(follower.vacationId)!.add(follower.userId);
        });

        const enrichedVacations = vacations.map((vacation: any) => {
            const vacationFollowers = followersByVacation.get(vacation.id) || new Set();
            const isFollowing = userId ? vacationFollowers.has(userId) : false;
            
            return {
                ...vacation.toJSON(),
                followersCount: vacationFollowers.size,
                isFollowing: isFollowing ? 1 : 0
            };
        });

        res.json(enrichedVacations);
    } catch (e) {
        next(e);
    }
}

export async function getVacationById(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacation = await Vacation.findByPk(req.params.id);

        if (!vacation) {
            return res.status(404).json({ message: 'Vacation not found' });
        }

        res.json(vacation);
    } catch (e) {
        next(e);
    }
}

export async function createVacation(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacationData = {
            ...req.body,
            imageFileName: req.imageFileName || null
        };

        const newVacation = await Vacation.create(vacationData);
        res.status(201).json(newVacation);
    } catch (e) {
        next(e);
    }
}

export async function updateVacation(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacation = await Vacation.findByPk(req.params.id);

        if (!vacation) {
            return res.status(404).json({ message: 'Vacation not found' });
        }

        // Handle image upload if new file exists
        if (req.imageFileName) {
            // Delete old image if exists
            if (vacation.imageFileName) {
                try {
                    await deleteImageFromS3(vacation.imageFileName);
                } catch (err) {
                    // Silently ignore deletion errors
                }
            }
        }

        const vacationData = {
            ...req.body,
            imageFileName: req.imageFileName || vacation.imageFileName
        };

        await vacation.update(vacationData);
        res.json(vacation);
    } catch (e) {
        next(e);
    }
}

export async function deleteVacation(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacation = await Vacation.findByPk(req.params.id);

        if (!vacation) {
            return res.status(404).json({ message: 'Vacation not found' });
        }

        // Delete image from S3 if exists
        if (vacation.imageFileName) {
            try {
                await deleteImageFromS3(vacation.imageFileName);
            } catch (err) {
                // Silently ignore deletion errors
            }
        }

        await vacation.destroy();
        res.status(204).send();
    } catch (e) {
        next(e);
    }
}

