import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('personal_growth_goals')
@Index(['userId'])
export class PersonalGrowthGoal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  /** Goal text, AES-256-GCM encrypted. */
  @Column('text')
  titleCiphertext: string;

  @Column({ default: 'active' })
  status: 'active' | 'done' | 'archived';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
