import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { Video } from './video.entity';
import { Block } from '../blocks/block.entity';
import { VideosController } from './videos.controller';
import { VideosService } from './videos.service';
import { UploadService } from './upload.service';
import { CompatibilityModule } from '../compatibility/compatibility.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Video, Block]),
    CompatibilityModule,
    MulterModule.register({ limits: { fileSize: 100 * 1024 * 1024 } }), // 100 MB
  ],
  controllers: [VideosController],
  providers: [VideosService, UploadService],
})
export class VideosModule {}
