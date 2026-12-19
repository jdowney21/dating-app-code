import { MigrationInterface, QueryRunner } from 'typeorm';

export class GrowthDashboard1797654673343 implements MigrationInterface {
  name = 'GrowthDashboard1797654673343';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "growth_settings" ("userId" character varying NOT NULL, "hiddenSections" jsonb NOT NULL DEFAULT '[]', "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_3fdc951a96c04e4726dc6cdad0d" PRIMARY KEY ("userId"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "personal_growth_goals" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "titleCiphertext" text NOT NULL, "status" character varying NOT NULL DEFAULT 'active', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_63e1297f6031e9c649bc09b4f07" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1fa9e3239f78106fbf6221ce7b" ON "personal_growth_goals" ("userId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "coaching_insights" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "templateKey" character varying NOT NULL, "text" text NOT NULL, "basis" jsonb NOT NULL DEFAULT '[]', "modelVersion" character varying NOT NULL, "dismissedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6d69afeaeb7fdff8a5b924e6bd6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6ab82f6785831eb76417cc79c2" ON "coaching_insights" ("userId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "burnout_checkins" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "energy" integer NOT NULL, "noteCiphertext" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7082e9f06faeca7b8418615267c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7498246f84576b9b21a94787d4" ON "burnout_checkins" ("userId", "createdAt") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7498246f84576b9b21a94787d4"`,
    );
    await queryRunner.query(`DROP TABLE "burnout_checkins"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6ab82f6785831eb76417cc79c2"`,
    );
    await queryRunner.query(`DROP TABLE "coaching_insights"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1fa9e3239f78106fbf6221ce7b"`,
    );
    await queryRunner.query(`DROP TABLE "personal_growth_goals"`);
    await queryRunner.query(`DROP TABLE "growth_settings"`);
  }
}
