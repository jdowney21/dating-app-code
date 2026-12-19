import { MigrationInterface, QueryRunner } from 'typeorm';

export class CompatibilityShadow1797655558149 implements MigrationInterface {
  name = 'CompatibilityShadow1797655558149';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "compatibility_shadow" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "viewerId" character varying NOT NULL, "candidateId" character varying NOT NULL, "summary" jsonb NOT NULL, "modelVersion" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a81b6f406f0cf9d3f1d73482e86" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_945461ff34e89a01c2ffaea5c0" ON "compatibility_shadow" ("viewerId", "createdAt") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_945461ff34e89a01c2ffaea5c0"`,
    );
    await queryRunner.query(`DROP TABLE "compatibility_shadow"`);
  }
}
