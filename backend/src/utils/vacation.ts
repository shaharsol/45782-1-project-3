import Vacation from '../models/Vacation';
import { deleteImageFromS3 } from '../services/s3';

/**
 * Finds a vacation by ID or throws 404 error
 * @param id - Vacation ID
 * @returns Vacation instance
 * @throws Error if vacation not found
 */
export async function findVacationOrFail(id: number | string): Promise<Vacation> {
    const vacation = await Vacation.findByPk(id);
    if (!vacation) {
        const error: any = new Error('Vacation not found');
        error.status = 404;
        throw error;
    }
    return vacation;
}

/**
 * Safely deletes an image from S3 (ignores errors)
 * @param imageFileName - Image file name to delete
 */
export async function safeDeleteImage(imageFileName: string | null | undefined): Promise<void> {
    if (!imageFileName) return;
    
    try {
        await deleteImageFromS3(imageFileName);
    } catch (err) {
        // Silently ignore deletion errors
    }
}

