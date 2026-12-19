import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('assessment_versions')
export class AssessmentVersion {
  @PrimaryColumn()
  id: string;

  @Column({ default: '' })
  description: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
