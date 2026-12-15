import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
  ) {}

  findByVideo(videoId: string): Promise<Comment[]> {
    return this.commentRepo.find({ where: { videoId }, order: { createdAt: 'ASC' } });
  }

  create(dto: CreateCommentDto): Promise<Comment> {
    return this.commentRepo.save(dto);
  }
}
