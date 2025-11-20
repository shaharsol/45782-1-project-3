import { CreateBucketCommand, S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import config from 'config';
import { randomUUID } from 'crypto';
import { extname } from 'path';

const s3Connection = JSON.parse(JSON.stringify({
    region: config.get<string>('aws.region'),
    endpoint: config.get<string>('aws.endpoint'),
    credentials: {
        accessKeyId: config.get<string>('aws.accessKeyId'),
        secretAccessKey: config.get<string>('aws.secretAccessKey')
    },
    forcePathStyle: true // Required for LocalStack
}));

const s3Client = new S3Client(s3Connection);

const BUCKET_NAME = config.get<string>('aws.bucketName');

export async function createAppBucketIfNotExists() {
    try {
        const result = await s3Client.send(
            new CreateBucketCommand({
                Bucket: BUCKET_NAME
            })
        );
    } catch (e) {
        // Bucket probably already exists, silently ignore
    }
}

export async function uploadImageToS3(file: { data: Buffer; mimetype: string; name: string }): Promise<string> {
    const fileName = `${randomUUID()}${extname(file.name)}`;
    
    const upload = new Upload({
        client: s3Client,
        params: {
            Bucket: BUCKET_NAME,
            Key: fileName,
            ContentType: file.mimetype,
            Body: file.data,
            ACL: 'public-read'
        }
    });

    const result = await upload.done();
    return fileName;
}

export async function deleteImageFromS3(fileName: string): Promise<void> {
    const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileName
    });

    await s3Client.send(command);
}

export function getImageUrl(fileName: string): string {
    const endpoint = config.get<string>('aws.endpoint');
    const bucketName = config.get<string>('aws.bucketName');
    
    // For LocalStack
    return `${endpoint}/${bucketName}/${fileName}`;
}

export default s3Client;

