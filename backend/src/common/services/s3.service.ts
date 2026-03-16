import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

export interface UploadResult {
  key: string;
  url: string;
  bucket: string;
  size: number;
  contentType: string;
  etag?: string;
}

export interface UploadOptions {
  folder?: string;
  filename?: string;
  contentType?: string;
  metadata?: Record<string, string>;
  makePublic?: boolean;
}

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly s3Client: S3Client;
  private readonly bucket: string;
  private readonly region: string;

  constructor(private configService: ConfigService) {
    this.region = this.configService.get<string>('AWS_REGION') || 'us-east-1';
    this.bucket =
      this.configService.get<string>('AWS_S3_BUCKET') || 'waias-documents';

    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');

    this.logger.log(`Initializing S3Service...`);
    this.logger.log(`Region: ${this.region}`);
    this.logger.log(`Bucket: ${this.bucket}`);
    this.logger.log(`Access Key ID: ${accessKeyId ? `${accessKeyId.substring(0, 8)}...` : 'NOT SET'}`);
    this.logger.log(`Secret Key: ${secretAccessKey ? 'SET (hidden)' : 'NOT SET'}`);

    if (!accessKeyId || !secretAccessKey) {
      this.logger.warn(
        'AWS credentials not configured. S3Service will be initialized but uploads will fail.',
      );
    }

    this.s3Client = new S3Client({
      region: this.region,
      credentials: accessKeyId && secretAccessKey
        ? {
            accessKeyId: accessKeyId.trim(),
            secretAccessKey: secretAccessKey.trim(),
          }
        : undefined,
    });

    this.logger.log(`S3Service initialized successfully`);
  }

  /**
   * Upload a file to S3
   */
  async uploadFile(
    file: Express.Multer.File,
    options: UploadOptions = {},
  ): Promise<UploadResult> {
    try {
      const {
        folder = 'uploads',
        filename,
        contentType,
        metadata = {},
        makePublic = false,
      } = options;

      // Generate unique filename if not provided
      const fileExtension = file.originalname.split('.').pop();
      const uniqueFilename =
        filename || `${uuidv4()}.${fileExtension}`;
      const key = `${folder}/${uniqueFilename}`;

      this.logger.log(`Uploading file to S3: ${key}`);

      // Prepare metadata - S3 metadata values must be ASCII-safe
      // Encode non-ASCII characters to prevent signature mismatch errors
      const sanitizeMetadataValue = (value: string): string => {
        return encodeURIComponent(value);
      };

      const s3Metadata: Record<string, string> = {
        originalName: sanitizeMetadataValue(file.originalname),
        uploadedAt: new Date().toISOString(),
      };

      // Add additional metadata, sanitizing values
      if (metadata) {
        for (const [key, value] of Object.entries(metadata)) {
          if (typeof value === 'string') {
            s3Metadata[key] = sanitizeMetadataValue(value);
          } else {
            s3Metadata[key] = String(value);
          }
        }
      }

      // Upload using multipart upload for better performance
      const upload = new Upload({
        client: this.s3Client,
        params: {
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: contentType || file.mimetype,
          Metadata: s3Metadata,
          ...(makePublic && { ACL: 'public-read' }),
        },
      });

      const result = await upload.done();

      const url = this.getPublicUrl(key);

      this.logger.log(`File uploaded successfully: ${url}`);

      return {
        key,
        url,
        bucket: this.bucket,
        size: file.size,
        contentType: contentType || file.mimetype,
        etag: result.ETag,
      };
    } catch (error) {
      this.logger.error(`Error uploading file to S3: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Upload a buffer to S3
   */
  async uploadBuffer(
    buffer: Buffer,
    key: string,
    contentType: string,
    metadata: Record<string, string> = {},
  ): Promise<UploadResult> {
    try {
      this.logger.log(`Uploading buffer to S3: ${key}`);

      // Sanitize metadata values to be ASCII-safe
      const sanitizedMetadata: Record<string, string> = {
        uploadedAt: new Date().toISOString(),
      };
      for (const [metaKey, value] of Object.entries(metadata)) {
        sanitizedMetadata[metaKey] = encodeURIComponent(value);
      }

      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        Metadata: sanitizedMetadata,
      });

      const result = await this.s3Client.send(command);

      const url = this.getPublicUrl(key);

      this.logger.log(`Buffer uploaded successfully: ${url}`);

      return {
        key,
        url,
        bucket: this.bucket,
        size: buffer.length,
        contentType,
        etag: result.ETag,
      };
    } catch (error) {
      this.logger.error(`Error uploading buffer to S3: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Delete a file from S3
   */
  async deleteFile(key: string): Promise<void> {
    try {
      this.logger.log(`Deleting file from S3: ${key}`);

      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.s3Client.send(command);

      this.logger.log(`File deleted successfully: ${key}`);
    } catch (error) {
      this.logger.error(`Error deleting file from S3: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(key: string): Promise<any> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const result = await this.s3Client.send(command);

      return {
        size: result.ContentLength,
        contentType: result.ContentType,
        lastModified: result.LastModified,
        metadata: result.Metadata,
        etag: result.ETag,
      };
    } catch (error) {
      this.logger.error(`Error getting file metadata: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Generate a signed URL for temporary access
   */
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn,
      });

      return signedUrl;
    } catch (error) {
      this.logger.error(`Error generating signed URL: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get public URL for a file
   */
  getPublicUrl(key: string): string {
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
  }

  /**
   * Extract key from S3 URL
   */
  extractKeyFromUrl(url: string): string | null {
    try {
      const regex = new RegExp(
        `https://${this.bucket}.s3.${this.region}.amazonaws.com/(.+)`,
      );
      const match = url.match(regex);
      return match ? match[1] : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(key: string): Promise<boolean> {
    try {
      await this.getFileMetadata(key);
      return true;
    } catch (error) {
      if (error.name === 'NotFound') {
        return false;
      }
      throw error;
    }
  }

  /**
   * Get folder path for case files
   */
  getCaseFolder(caseId: string, fileType: string): string {
    return `cases/${caseId}/${fileType}`;
  }

  /**
   * Generate versioned filename
   */
  generateVersionedFilename(
    originalName: string,
    version: number,
  ): string {
    const extension = originalName.split('.').pop();
    const nameWithoutExt = originalName.replace(`.${extension}`, '');
    const timestamp = Date.now();
    return `${nameWithoutExt}_v${version}_${timestamp}.${extension}`;
  }
}
