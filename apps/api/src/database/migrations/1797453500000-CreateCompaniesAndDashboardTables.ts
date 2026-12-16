import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCompaniesAndDashboardTables1797453500000 implements MigrationInterface {
  name = 'CreateCompaniesAndDashboardTables1797453500000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "companies" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" character varying(160) NOT NULL,
        "slug" character varying(160) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_companies_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX "UQ_companies_slug" ON "companies" ("slug")`);

    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "company_id" uuid`);
    await queryRunner.query(`
      INSERT INTO "companies" ("id", "name", "slug")
      VALUES ('00000000-0000-4000-8000-000000000001', 'Northline Studio', 'northline-studio')
      ON CONFLICT ("slug") DO NOTHING
    `);
    await queryRunner.query(`
      UPDATE "users"
      SET "company_id" = (SELECT "id" FROM "companies" WHERE "slug" = 'northline-studio')
      WHERE "company_id" IS NULL
    `);
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "company_id" SET NOT NULL`);
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD CONSTRAINT "FK_users_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id")
      ON DELETE CASCADE
    `);
    await queryRunner.query(`CREATE INDEX "IDX_users_company_id" ON "users" ("company_id")`);

    await queryRunner.query(`
      CREATE TABLE "suppliers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "name" character varying(160) NOT NULL,
        "country" character varying(100) NOT NULL,
        "contact_name" character varying(120),
        "contact_email" character varying(255),
        "contact_phone" character varying(60),
        "status" character varying(20) NOT NULL DEFAULT 'active',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_suppliers_id" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_suppliers_status" CHECK ("status" IN ('active', 'inactive')),
        CONSTRAINT "FK_suppliers_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_suppliers_company_id" ON "suppliers" ("company_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "materials" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "name" character varying(160) NOT NULL,
        "category" character varying(100) NOT NULL,
        "description" text,
        "country_of_origin" character varying(100) NOT NULL,
        "composition" text,
        "recyclability_info" text,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_materials_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_materials_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_materials_company_id" ON "materials" ("company_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "name" character varying(200) NOT NULL,
        "sku" character varying(80) NOT NULL,
        "description" text,
        "brand" character varying(160) NOT NULL,
        "category" character varying(100) NOT NULL,
        "image_url" text,
        "country_of_manufacture" character varying(100) NOT NULL,
        "production_date" date,
        "status" character varying(20) NOT NULL DEFAULT 'draft',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_products_id" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_products_status" CHECK ("status" IN ('draft', 'active', 'archived')),
        CONSTRAINT "FK_products_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_products_company_sku" ON "products" ("company_id", "sku")`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_products_company_id" ON "products" ("company_id")`);

    await queryRunner.query(`
      CREATE TABLE "components" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "name" character varying(160) NOT NULL,
        "description" text,
        "quantity" integer NOT NULL DEFAULT 1,
        "unit" character varying(30) NOT NULL DEFAULT 'unit',
        "country_of_origin" character varying(100),
        "material_id" uuid,
        "supplier_id" uuid,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_components_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_components_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_components_product_id" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_components_material_id" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_components_supplier_id" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE SET NULL
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_components_company_id" ON "components" ("company_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_components_product_id" ON "components" ("product_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "passports" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "public_id" character varying(64) NOT NULL,
        "version" integer NOT NULL DEFAULT 1,
        "published_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_passports_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_passports_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_passports_product_id" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_passports_public_id" ON "passports" ("public_id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_passports_product_version" ON "passports" ("product_id", "version")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_passports_company_id" ON "passports" ("company_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "lifecycle_events" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "event_type" character varying(80) NOT NULL,
        "entity_type" character varying(40) NOT NULL,
        "entity_id" uuid NOT NULL,
        "description" text NOT NULL,
        "before_state" jsonb,
        "after_state" jsonb,
        "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_lifecycle_events_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_lifecycle_events_company_id" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_lifecycle_events_company_occurred" ON "lifecycle_events" ("company_id", "occurred_at")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_lifecycle_events_company_occurred"`);
    await queryRunner.query(`DROP TABLE "lifecycle_events"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_passports_company_id"`);
    await queryRunner.query(`DROP INDEX "public"."UQ_passports_product_version"`);
    await queryRunner.query(`DROP INDEX "public"."UQ_passports_public_id"`);
    await queryRunner.query(`DROP TABLE "passports"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_components_product_id"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_components_company_id"`);
    await queryRunner.query(`DROP TABLE "components"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_products_company_id"`);
    await queryRunner.query(`DROP INDEX "public"."UQ_products_company_sku"`);
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_materials_company_id"`);
    await queryRunner.query(`DROP TABLE "materials"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_suppliers_company_id"`);
    await queryRunner.query(`DROP TABLE "suppliers"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_users_company_id"`);
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_users_company_id"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "company_id"`);
    await queryRunner.query(`DROP INDEX "public"."UQ_companies_slug"`);
    await queryRunner.query(`DROP TABLE "companies"`);
  }
}
