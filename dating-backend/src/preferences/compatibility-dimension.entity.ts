import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('compatibility_dimensions')
export class CompatibilityDimension {
  @PrimaryColumn()
  key: string;

  @Column()
  label: string;

  @Column()
  topic: string;

  @Column({ type: 'jsonb' })
  options: { value: string; label: string; aligned: string }[];

  @Column()
  order: number;
}
