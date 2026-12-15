import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ default: '' })
  bio: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @Column({ nullable: true })
  dateOfBirth: Date;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  genderPreference: string;

  @Column({ nullable: true })
  intent: string; // serious | casual | friends | unsure

  @Column({ nullable: true })
  city: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: 100 })
  civilityScore: number;

  @Column({ default: false })
  isPremium: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
