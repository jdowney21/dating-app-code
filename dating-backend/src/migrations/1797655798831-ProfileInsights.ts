import { MigrationInterface, QueryRunner } from 'typeorm';

export class ProfileInsights1797655798831 implements MigrationInterface {
  name = 'ProfileInsights1797655798831';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "profile_insights" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "indicatorKey" character varying NOT NULL, "source" character varying NOT NULL, "hiddenAt" TIMESTAMP WITH TIME ZONE, "publishedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_19b3ac104de47dcf8383ab23cb8" UNIQUE ("userId", "indicatorKey"), CONSTRAINT "PK_6e1ebc057dbbe6e6687278063d7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "insight_appeals" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "indicatorKey" character varying NOT NULL, "messageCiphertext" text, "status" character varying NOT NULL DEFAULT 'pending', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_cadb848631e8d6b656e870ca83f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7325dd84a3b7be51cde419b40f" ON "insight_appeals" ("userId") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7325dd84a3b7be51cde419b40f"`,
    );
    await queryRunner.query(`DROP TABLE "insight_appeals"`);
    await queryRunner.query(`DROP TABLE "profile_insights"`);
  }
}
