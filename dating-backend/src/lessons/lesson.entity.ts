import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column('text')
  content: string;

  @Column()
  category: string;

  @Column()
  order: number;

  @Column({ default: false })
  isPremium: boolean;

  @Column({ default: 5 })
  estimatedMinutes: number;
}
