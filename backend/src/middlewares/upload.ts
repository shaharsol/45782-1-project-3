import { NextFunction, Request, Response } from 'express';
import { UploadedFile } from 'express-fileupload';
import { uploadImageToS3 } from '../services/s3';

declare global {
    namespace Express {
        interface Request {
            imageUrl?: string;
            imageFileName?: string;
        }
    }
}

export default async function fileUploader(req: Request, res: Response, next: NextFunction) {
    if (!req.files) {
        return next();
    }
    
    if (!req.files.image) {
        return next();
    }

    const file = req.files.image as UploadedFile;
    const { mimetype, data, name } = file;

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(mimetype)) {
        return next({
            status: 400,
            message: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'
        });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (data.length > maxSize) {
        return next({
            status: 400,
            message: 'Image size must be less than 5MB.'
        });
    }

    try {
        const fileName = await uploadImageToS3({
            data: data as Buffer,
            mimetype,
            name
        });
        
        req.imageFileName = fileName;
        req.imageUrl = `/vacation-images/${fileName}`;
        next();
    } catch (error) {
        next({
            status: 500,
            message: 'Failed to upload image.'
        });
    }
}



