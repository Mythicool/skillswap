import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadsService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor(private configService: ConfigService) {
    const region = this.configService.get('AWS_REGION');
    const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY');
    this.bucketName = this.configService.get('AWS_S3_BUCKET');

    if (region && accessKeyId && secretAccessKey && this.bucketName) {
      this.s3Client = new S3Client({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
    }
  }

  async generatePresignedUploadUrl(
    userId: string,
    fileName: string,
    fileType: string,
    folder: string = 'uploads',
  ) {
    if (!this.s3Client) {
      throw new BadRequestException('S3 not configured');
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
    ];

    if (!allowedTypes.includes(fileType)) {
      throw new BadRequestException('File type not allowed');
    }

    // Generate unique file name
    const fileExtension = fileName.split('.').pop();
    const uniqueFileName = `${folder}/${userId}/${uuidv4()}.${fileExtension}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: uniqueFileName,
        ContentType: fileType,
        Metadata: {
          userId,
          originalName: fileName,
        },
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn: 3600, // 1 hour
      });

      return {
        uploadUrl: signedUrl,
        fileKey: uniqueFileName,
        publicUrl: `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${uniqueFileName}`,
      };
    } catch (error) {
      throw new BadRequestException('Failed to generate upload URL');
    }
  }

  async generatePresignedDownloadUrl(fileKey: string, expiresIn: number = 3600) {
    if (!this.s3Client) {
      throw new BadRequestException('S3 not configured');
    }

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn,
      });

      return { downloadUrl: signedUrl };
    } catch (error) {
      throw new BadRequestException('Failed to generate download URL');
    }
  }

  async deleteFile(fileKey: string, userId: string) {
    if (!this.s3Client) {
      throw new BadRequestException('S3 not configured');
    }

    // Verify the file belongs to the user
    if (!fileKey.includes(userId)) {
      throw new BadRequestException('Unauthorized to delete this file');
    }

    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
      });

      await this.s3Client.send(command);
      return { success: true };
    } catch (error) {
      throw new BadRequestException('Failed to delete file');
    }
  }

  async uploadBuffer(
    buffer: Buffer,
    fileName: string,
    fileType: string,
    userId: string,
    folder: string = 'uploads',
  ) {
    if (!this.s3Client) {
      throw new BadRequestException('S3 not configured');
    }

    const fileExtension = fileName.split('.').pop();
    const uniqueFileName = `${folder}/${userId}/${uuidv4()}.${fileExtension}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: uniqueFileName,
        Body: buffer,
        ContentType: fileType,
        Metadata: {
          userId,
          originalName: fileName,
        },
      });

      await this.s3Client.send(command);

      return {
        fileKey: uniqueFileName,
        publicUrl: `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${uniqueFileName}`,
      };
    } catch (error) {
      throw new BadRequestException('Failed to upload file');
    }
  }

  getPublicUrl(fileKey: string): string {
    return `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${fileKey}`;
  }

  // Helper method to validate image files
  validateImageFile(fileType: string, fileSize: number) {
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedImageTypes.includes(fileType)) {
      throw new BadRequestException('Only image files are allowed');
    }

    if (fileSize > maxSize) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    return true;
  }

  // Helper method to validate document files
  validateDocumentFile(fileType: string, fileSize: number) {
    const allowedDocTypes = ['application/pdf', 'text/plain', 'application/msword'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedDocTypes.includes(fileType)) {
      throw new BadRequestException('Only document files are allowed');
    }

    if (fileSize > maxSize) {
      throw new BadRequestException('File size must be less than 10MB');
    }

    return true;
  }
}
