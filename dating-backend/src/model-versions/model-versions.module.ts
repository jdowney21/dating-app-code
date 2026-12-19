import { Global, Injectable, Module, OnModuleInit } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ModelVersion } from './model-version.entity';
import { MODEL_VERSIONS } from './model-versions';

@Injectable()
export class ModelVersionsService implements OnModuleInit {
  constructor(
    @InjectRepository(ModelVersion)
    private readonly repo: Repository<ModelVersion>,
  ) {}

  async onModuleInit() {
    await this.repo.save(
      Object.entries(MODEL_VERSIONS).map(([key, v]) => ({
        key,
        version: v.version,
        description: v.description,
      })),
    );
  }
}

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([ModelVersion])],
  providers: [ModelVersionsService],
})
export class ModelVersionsModule {}
