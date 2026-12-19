import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/** Version of each deterministic algorithm or question bank, recorded with every derived row. */
@Entity('model_versions')
export class ModelVersion {
  @PrimaryColumn()
  key: string;

  @Column()
  version: string;

  @Column({ default: '' })
  description: string;

  @CreateDateColumn()
  createdAt: Date;
}
