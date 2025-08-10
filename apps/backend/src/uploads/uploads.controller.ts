import { 
  Controller, 
  Post, 
  Delete, 
  Body, 
  UseGuards, 
  Request, 
  UseInterceptors, 
  UploadedFile,
  BadRequestException,
  Param
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UploadsService } from './uploads.service';

@ApiTags('Uploads')
@Controller('uploads')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class UploadsController {
  constructor(private uploadsService: UploadsService) {}

  @Post('presigned-url')
  @ApiOperation({ summary: 'Generate presigned URL for file upload' })
  async generatePresignedUrl(
    @Request() req,
    @Body() body: { fileName: string; fileType: string; folder?: string }
  ) {
    return this.uploadsService.generatePresignedUploadUrl(
      req.user.id,
      body.fileName,
      body.fileType,
      body.folder || 'uploads'
    );
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload user avatar' })
  async uploadAvatar(
    @Request() req,
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate image file
    this.uploadsService.validateImageFile(file.mimetype, file.size);

    const result = await this.uploadsService.uploadBuffer(
      file.buffer,
      file.originalname,
      file.mimetype,
      req.user.id,
      'avatars'
    );

    return result;
  }

  @Post('document')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload document file' })
  async uploadDocument(
    @Request() req,
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate document file
    this.uploadsService.validateDocumentFile(file.mimetype, file.size);

    const result = await this.uploadsService.uploadBuffer(
      file.buffer,
      file.originalname,
      file.mimetype,
      req.user.id,
      'documents'
    );

    return result;
  }

  @Post('download-url')
  @ApiOperation({ summary: 'Generate presigned URL for file download' })
  async generateDownloadUrl(
    @Body() body: { fileKey: string; expiresIn?: number }
  ) {
    return this.uploadsService.generatePresignedDownloadUrl(
      body.fileKey,
      body.expiresIn || 3600
    );
  }

  @Delete(':fileKey')
  @ApiOperation({ summary: 'Delete uploaded file' })
  async deleteFile(
    @Request() req,
    @Param('fileKey') fileKey: string
  ) {
    // Decode the file key if it's URL encoded
    const decodedFileKey = decodeURIComponent(fileKey);
    return this.uploadsService.deleteFile(decodedFileKey, req.user.id);
  }
}
