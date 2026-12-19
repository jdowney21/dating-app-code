import { MigrationInterface, QueryRunner } from 'typeorm';

export class RelationshipReadinessFoundations1797653059987
  implements MigrationInterface
{
  name = 'RelationshipReadinessFoundations1797653059987';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "relationship_preferences" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "dimensionKey" character varying NOT NULL, "value" character varying NOT NULL, "importance" character varying NOT NULL DEFAULT 'important', "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_560e4f09c9d37d2ceeccbd6ef44" UNIQUE ("userId", "dimensionKey"), CONSTRAINT "PK_e0091fce9e4368f52b7da953b6a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_862f857ea21b0a9ab3370abed0" ON "relationship_preferences" ("userId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "compatibility_dimensions" ("key" character varying NOT NULL, "label" character varying NOT NULL, "topic" character varying NOT NULL, "options" jsonb NOT NULL, "order" integer NOT NULL, CONSTRAINT "PK_fc5194ca34660468fb55bda0f5d" PRIMARY KEY ("key"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "model_versions" ("key" character varying NOT NULL, "version" character varying NOT NULL, "description" character varying NOT NULL DEFAULT '', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_15d4d11312e14cd549c60276c80" PRIMARY KEY ("key"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "feature_flag" ("key" character varying NOT NULL, "enabled" boolean NOT NULL DEFAULT false, "description" character varying NOT NULL DEFAULT '', "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_960310efa932f7a29eec57350b3" PRIMARY KEY ("key"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "analytics_consent" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "purpose" character varying NOT NULL, "granted" boolean NOT NULL, "policyVersion" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4743ea4362b4ef990539c9f4e2e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7cec7ebbd50490ba96e454608e" ON "analytics_consent" ("userId", "purpose", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "analytics_audit_events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "action" character varying NOT NULL, "target" character varying NOT NULL DEFAULT '', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_94f431707126a7f56529ce9c9f9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_31bd5e03ff2caa0896422e8fb6" ON "analytics_audit_events" ("userId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "relationship_assessments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" character varying NOT NULL, "versionId" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'in_progress', "startedAt" TIMESTAMP NOT NULL DEFAULT now(), "completedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_0dd1c17e6733b5d3104a964bbb3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7ac2455b19c67bde4968cb2230" ON "relationship_assessments" ("userId", "startedAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "assessment_versions" ("id" character varying NOT NULL, "description" character varying NOT NULL DEFAULT '', "active" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7c132bd1b96001adf3601276ce3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "assessment_responses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "assessmentId" character varying NOT NULL, "userId" character varying NOT NULL, "questionKey" character varying NOT NULL, "optionIds" jsonb NOT NULL DEFAULT '[]', "reflectionCiphertext" text, "skipped" boolean NOT NULL DEFAULT false, "correctedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fc4137de14c176c0f1bba4b2a51" UNIQUE ("assessmentId", "questionKey"), CONSTRAINT "PK_9604af439812c326d6e2618b56d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c2fc9a5b0007be12dae854808f" ON "assessment_responses" ("userId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "assessment_questions" ("id" character varying NOT NULL, "versionId" character varying NOT NULL, "questionKey" character varying NOT NULL, "category" character varying NOT NULL, "format" character varying NOT NULL, "prompt" text NOT NULL, "multi" boolean NOT NULL DEFAULT false, "options" jsonb NOT NULL DEFAULT '[]', "order" integer NOT NULL, CONSTRAINT "PK_b47caf1bca7fa7b888dd02cfe73" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3b45be12e7c481bc32dac08542" ON "assessment_questions" ("versionId", "order") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3b45be12e7c481bc32dac08542"`,
    );
    await queryRunner.query(`DROP TABLE "assessment_questions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c2fc9a5b0007be12dae854808f"`,
    );
    await queryRunner.query(`DROP TABLE "assessment_responses"`);
    await queryRunner.query(`DROP TABLE "assessment_versions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7ac2455b19c67bde4968cb2230"`,
    );
    await queryRunner.query(`DROP TABLE "relationship_assessments"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_31bd5e03ff2caa0896422e8fb6"`,
    );
    await queryRunner.query(`DROP TABLE "analytics_audit_events"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7cec7ebbd50490ba96e454608e"`,
    );
    await queryRunner.query(`DROP TABLE "analytics_consent"`);
    await queryRunner.query(`DROP TABLE "feature_flag"`);
    await queryRunner.query(`DROP TABLE "model_versions"`);
    await queryRunner.query(`DROP TABLE "compatibility_dimensions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_862f857ea21b0a9ab3370abed0"`,
    );
    await queryRunner.query(`DROP TABLE "relationship_preferences"`);
  }
}
