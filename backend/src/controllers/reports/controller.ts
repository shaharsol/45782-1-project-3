import { NextFunction, Response } from "express";
import Vacation from "../../models/Vacation";
import { AuthRequest } from "../../middlewares/auth";
import { enrichVacationsWithFollowers } from "../../utils/reports";

export async function getVacationsReport(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
) {
    try {
        const vacations = await Vacation.findAll({
            order: [['destination', 'ASC']]
        });

        const enrichedVacations = await enrichVacationsWithFollowers(vacations);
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

        const enrichedVacations = await enrichVacationsWithFollowers(vacations);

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

