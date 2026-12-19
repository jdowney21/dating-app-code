import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/** Lets users switch off individual dashboard features. */
@Entity('growth_settings')
export class GrowthSettings {
  @PrimaryColumn()
  userId: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  hiddenSections: string[];

  @UpdateDateColumn()
  updatedAt: Date;
}
