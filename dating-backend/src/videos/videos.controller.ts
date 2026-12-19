import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VideosService } from './videos.service';
import { UploadService } from './upload.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CompatibilityService } from '../compatibility/compatibility.service';

@Controller('videos')
export class VideosController {
  constructor(
    private readonly videosService: VideosService,
    private readonly uploadService: UploadService,
    private readonly compatibility: CompatibilityService,
  ) {}

  @Get()
  async findAll(@CurrentUser() userId: string) {
    const videos = await this.videosService.findAll(userId);
    // Shadow mode (flag compatibility.shadow): logs only, never changes the feed.
    void this.compatibility.shadowLog(
      userId,
      videos.map((v) => v.userId),
    );
    return videos;
  }

  @Get('user/:userId')
  findByUser(@Param('userId') userId: string) {
    return this.videosService.findByUser(userId);
  }

  @Post()
  create(@Body() dto: CreateVideoDto) {
    return this.videosService.create(dto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('video'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('caption') caption: string,
    @CurrentUser() userId: string,
  ) {
    if (!file) throw new BadRequestException('No video file provided');
    const url = await this.uploadService.uploadVideo(
      file.buffer,
      file.mimetype,
    );
    return this.videosService.create({ userId, url, caption: caption ?? '' });
  }
}
