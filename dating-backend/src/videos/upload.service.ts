import { Injectable } from '@nestjs/common';
import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { v4 as uuid } from 'uuid';

@Injectable()
export class UploadService {
  private readonly s3 = new S3Client({
    region: process.env.AWS_REGION ?? 'us-east-2',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
    followRegionRedirects: true,
  });

  private readonly bucket = process.env.AWS_S3_BUCKET ?? 'flick-videos';

  async uploadVideo(buffer: Buffer, mimetype: string): Promise<string> {
    const key = `videos/${uuid()}.mp4`;
    const upload = new Upload({
      client: this.s3,
      params: {
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimetype,
      },
    });
    const result = await upload.done() as any;
    return result.Location ?? `https://${this.bucket}.s3.amazonaws.com/${key}`;
  }
}
