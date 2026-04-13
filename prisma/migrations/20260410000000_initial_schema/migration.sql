-- CreateRole
CREATE TABLE "roles" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(50) NOT NULL,
    "code" VARCHAR(50) NOT NULL UNIQUE,
    "description" VARCHAR(255),
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "roles_status_idx" ON "roles"("status");
CREATE INDEX "roles_code_idx" ON "roles"("code");

-- CreatePermission
CREATE TABLE "permissions" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(50) NOT NULL,
    "code" VARCHAR(100) NOT NULL UNIQUE,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "permissions_code_idx" ON "permissions"("code");

-- CreateUser
CREATE TABLE "users" (
    "id" SERIAL PRIMARY KEY,
    "username" VARCHAR(50) NOT NULL UNIQUE,
    "nickname" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "email" VARCHAR(100) UNIQUE,
    "phone" VARCHAR(20),
    "avatar" VARCHAR(500),
    "role_id" INTEGER,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "users_username_idx" ON "users"("username");
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "users_role_id_idx" ON "users"("role_id");
CREATE INDEX "users_status_idx" ON "users"("status");

-- CreateMenu
CREATE TABLE "menus" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(50) NOT NULL,
    "path" VARCHAR(200),
    "icon" VARCHAR(100),
    "component" VARCHAR(200),
    "sort" INTEGER NOT NULL DEFAULT 0,
    "parent_id" INTEGER,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "menus_parent_id_idx" ON "menus"("parent_id");
CREATE INDEX "menus_status_idx" ON "menus"("status");

-- CreateRolePermission
CREATE TABLE "role_permissions" (
    "id" SERIAL PRIMARY KEY,
    "role_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("role_id", "permission_id")
);

CREATE INDEX "role_permissions_role_id_idx" ON "role_permissions"("role_id");
CREATE INDEX "role_permissions_permission_id_idx" ON "role_permissions"("permission_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

ALTER TABLE "menus" ADD CONSTRAINT "menus_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "menus"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- CreateComments
COMMENT ON TABLE "roles" IS '角色表，存储系统角色信息';
COMMENT ON COLUMN "roles"."id" IS '角色ID，主键';
COMMENT ON COLUMN "roles"."name" IS '角色名称';
COMMENT ON COLUMN "roles"."code" IS '角色编码，唯一标识';
COMMENT ON COLUMN "roles"."description" IS '角色描述';
COMMENT ON COLUMN "roles"."status" IS '状态：1启用，0禁用';
COMMENT ON COLUMN "roles"."created_at" IS '创建时间';
COMMENT ON COLUMN "roles"."updated_at" IS '更新时间';

COMMENT ON TABLE "permissions" IS '权限表，存储系统权限信息';
COMMENT ON COLUMN "permissions"."id" IS '权限ID，主键';
COMMENT ON COLUMN "permissions"."name" IS '权限名称';
COMMENT ON COLUMN "permissions"."code" IS '权限编码，唯一标识';
COMMENT ON COLUMN "permissions"."description" IS '权限描述';
COMMENT ON COLUMN "permissions"."created_at" IS '创建时间';

COMMENT ON TABLE "users" IS '用户表，存储系统用户信息';
COMMENT ON COLUMN "users"."id" IS '用户ID，主键';
COMMENT ON COLUMN "users"."username" IS '用户名，唯一';
COMMENT ON COLUMN "users"."nickname" IS '用户昵称';
COMMENT ON COLUMN "users"."password_hash" IS '密码哈希值';
COMMENT ON COLUMN "users"."email" IS '邮箱';
COMMENT ON COLUMN "users"."phone" IS '手机号';
COMMENT ON COLUMN "users"."avatar" IS '头像URL';
COMMENT ON COLUMN "users"."role_id" IS '关联角色ID，外键';
COMMENT ON COLUMN "users"."status" IS '状态：1启用，0禁用';
COMMENT ON COLUMN "users"."last_login_at" IS '最后登录时间';
COMMENT ON COLUMN "users"."created_at" IS '创建时间';
COMMENT ON COLUMN "users"."updated_at" IS '更新时间';

COMMENT ON TABLE "menus" IS '菜单表，存储系统菜单信息';
COMMENT ON COLUMN "menus"."id" IS '菜单ID，主键';
COMMENT ON COLUMN "menus"."name" IS '菜单名称';
COMMENT ON COLUMN "menus"."path" IS '路由路径';
COMMENT ON COLUMN "menus"."icon" IS '菜单图标';
COMMENT ON COLUMN "menus"."component" IS '组件路径';
COMMENT ON COLUMN "menus"."sort" IS '排序号';
COMMENT ON COLUMN "menus"."parent_id" IS '父菜单ID，外键，自关联';
COMMENT ON COLUMN "menus"."status" IS '状态：1启用，0禁用';
COMMENT ON COLUMN "menus"."created_at" IS '创建时间';
COMMENT ON COLUMN "menus"."updated_at" IS '更新时间';

COMMENT ON TABLE "role_permissions" IS '角色权限关联表，存储角色与权限的对应关系';
COMMENT ON COLUMN "role_permissions"."id" IS '记录ID，主键';
COMMENT ON COLUMN "role_permissions"."role_id" IS '角色ID，外键';
COMMENT ON COLUMN "role_permissions"."permission_id" IS '权限ID，外键';
COMMENT ON COLUMN "role_permissions"."created_at" IS '创建时间';

-- Prisma migrate lock table
CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    VARCHAR(36) PRIMARY KEY,
    "checksum"              VARCHAR(64) NOT NULL,
    "finished_at"           TIMESTAMPTZ,
    "migration_name"        VARCHAR(255) NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        TIMESTAMPTZ,
    "started_at"            TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count"   INTEGER NOT NULL DEFAULT 0
);
