import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('feature_flag')
export class FeatureFlag {
  @PrimaryColumn()
  key: string;

  @Column({ default: false })
  enabled: boolean;

  @Column({ default: '' })
  description: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
