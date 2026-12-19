import { MigrationInterface, QueryRunner } from 'typeorm';

export class RelationshipAnalytics1797655350846 implements MigrationInterface {
  name = 'RelationshipAnalytics1797655350846';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "reciprocity_metrics" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "metricKey" character varying NOT NULL, "status" character varying NOT NULL, "value" double precision, "bucket" character varying, "sampleSize" integer NOT NULL, "confidence" character varying, "modelVersion" character varying NOT NULL, "computedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_d20d76dcd27d9b039094ab5829f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_51396379869afeb766463e7caf" ON "reciprocity_metrics" ("userId", "metricKey", "computedAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "behavioral_observations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "matchId" character varying NOT NULL, "messageCount" integer NOT NULL, "userMessageCount" integer NOT NULL, "sessions" integer NOT NULL, "userInitiatedSessions" integer NOT NULL, "firstAt" TIMESTAMP WITH TIME ZONE NOT NULL, "lastAt" TIMESTAMP WITH TIME ZONE NOT NULL, "computedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_17bf04235018b1d6b5e5afd1534" UNIQUE ("userId", "matchId"), CONSTRAINT "PK_6b9bb2ec9d07bfb9798f101247b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7c1594388b0ae6a78b102020ea" ON "behavioral_observations" ("userId") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7c1594388b0ae6a78b102020ea"`,
    );
    await queryRunner.query(`DROP TABLE "behavioral_observations"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_51396379869afeb766463e7caf"`,
    );
    await queryRunner.query(`DROP TABLE "reciprocity_metrics"`);
  }
}
