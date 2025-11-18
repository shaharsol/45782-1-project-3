import { NextFunction, Response } from "express";
import Vacation from "../../models/Vacation";
import Follower from "../../models/Follower";
import { AuthRequest } from "../../middlewares/auth";

export async function getVacationsReport(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacations = await Vacation.findAll({
            order: [['destination', 'ASC']]
        });

        const followers = await Follower.findAll();

        const enrichedVacations = vacations.map((vacation: any) => {
            const vacationFollowers = followers.filter(f => f.vacationId === vacation.id);
            
            return {
                ...vacation.toJSON(),
                followersCount: vacationFollowers.length
            };
        });

        res.json(enrichedVacations);
    } catch (e) {
        next(e);
    }
}

export async function downloadCSV(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacations = await Vacation.findAll({
            order: [['destination', 'ASC']]
        });

        const followers = await Follower.findAll();

        const enrichedVacations = vacations.map((vacation: any) => {
            const vacationFollowers = followers.filter(f => f.vacationId === vacation.id);
            
            return {
                ...vacation.toJSON(),
                followersCount: vacationFollowers.length
            };
        });

        const csvHeader = 'Destination,Description,Start Date,End Date,Price,Followers Count\n';
        const csvRows = enrichedVacations.map((v: any) => {
            return `"${v.destination}","${v.description}","${v.startDate}","${v.endDate}",${v.price},${v.followersCount || 0}`;
        }).join('\n');

        const csvContent = csvHeader + csvRows;

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="vacations_report.csv"');
        res.send(csvContent);
    } catch (e) {
        next(e);
    }
}

