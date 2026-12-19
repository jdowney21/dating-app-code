import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('relationship_preferences')
@Unique(['userId', 'dimensionKey'])
@Index(['userId'])
export class RelationshipPreference {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  dimensionKey: string;

  @Column()
  value: string;

  @Column({ default: 'important' })
  importance: 'important' | 'flexible' | 'dealbreaker';

  @UpdateDateColumn()
  updatedAt: Date;
}
