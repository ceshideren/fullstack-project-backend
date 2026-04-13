const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const ApiResponse = require("../utils/response");
const authMiddleware = require("../middlewares/auth");

function normalizeStatus(value, defaultValue = 1) {
  if (value === undefined || value === null) {
    return defaultValue;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    return defaultValue;
  }
  return num;
}

function isValidId(id) {
  const num = Number(id);
  return Number.isInteger(num) && num > 0;
}

function parseId(id) {
  return parseInt(id, 10);
}

function logRoleError(context, error, extra) {
  console.error(`[RoleRoute] ${context}`, {
    params: extra && extra.params,
    body: extra && extra.body,
    message: error && error.message,
    stack: error && error.stack,
  });
}

router.use(authMiddleware);

async function listRoles(req, res) {
  try {
    const roles = await prisma.role.findMany({
      include: {
        rolePermissions: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const rolesWithPermissions = roles.map((role) => ({
      ...role,
      permissionIds: (role.rolePermissions || []).map((rp) => rp.permissionId),
      permissionCount: (role.rolePermissions || []).length,
    }));

    return res
      .status(200)
      .json(ApiResponse.success(rolesWithPermissions, "获取成功"));
  } catch (error) {
    logRoleError("POST /api/role/list", error, {
      params: req.params,
      body: req.body,
    });
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
}

async function getRoleById(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json(ApiResponse.error("无效的角色ID", 400));
    }

    const role = await prisma.role.findUnique({
      where: { id: parseId(req.params.id) },
      include: {
        rolePermissions: true,
      },
    });

    if (!role) {
      return res.status(404).json(ApiResponse.error("角色不存在", 404));
    }

    const permissionIds = (role.rolePermissions || []).map(
      (rp) => rp.permissionId,
    );

    return res.status(200).json(
      ApiResponse.success(
        {
          ...role,
          permissionIds,
        },
        "获取成功",
      ),
    );
  } catch (error) {
    logRoleError("GET /api/role/:id", error, {
      params: req.params,
      body: req.body,
    });
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
}

async function createRole(req, res) {
  try {
    const { name, code, description, status, permissionIds } = req.body;

    if (!name || !code) {
      return res.status(400).json(ApiResponse.error("缺少必需参数", 400));
    }

    const existingRole = await prisma.role.findUnique({
      where: { code },
    });

    if (existingRole) {
      return res.status(400).json(ApiResponse.error("角色编码已存在", 400));
    }

    const normalizedStatus = normalizeStatus(status, 1);

    const role = await prisma.$transaction(async (tx) => {
      const newRole = await tx.role.create({
        data: {
          name,
          code,
          description,
          status: normalizedStatus,
        },
      });

      if (permissionIds && permissionIds.length > 0) {
        for (const permissionId of permissionIds) {
          await tx.rolePermission.create({
            data: {
              roleId: newRole.id,
              permissionId: parseId(permissionId),
            },
          });
        }
      }

      return newRole;
    });

    return res.status(201).json(ApiResponse.success(role, "创建成功"));
  } catch (error) {
    logRoleError("POST /api/role", error, {
      params: req.params,
      body: req.body,
    });
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
}

async function updateRole(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json(ApiResponse.error("无效的角色ID", 400));
    }

    const { name, description, status, permissionIds } = req.body;

    const existingRole = await prisma.role.findUnique({
      where: { id: parseId(req.params.id) },
    });

    if (!existingRole) {
      return res.status(404).json(ApiResponse.error("角色不存在", 404));
    }

    const role = await prisma.$transaction(async (tx) => {
      const updateData = {};

      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (status !== undefined) {
        updateData.status = normalizeStatus(status, existingRole.status);
      }

      const updatedRole = await tx.role.update({
        where: { id: parseId(req.params.id) },
        data: updateData,
      });

      if (permissionIds !== undefined) {
        await tx.rolePermission.deleteMany({
          where: { roleId: parseId(req.params.id) },
        });

        if (permissionIds.length > 0) {
          for (const permissionId of permissionIds) {
            await tx.rolePermission.create({
              data: {
                roleId: updatedRole.id,
                permissionId: parseId(permissionId),
              },
            });
          }
        }
      }

      return updatedRole;
    });

    return res.status(200).json(ApiResponse.success(role, "更新成功"));
  } catch (error) {
    logRoleError("PUT /api/role/:id", error, {
      params: req.params,
      body: req.body,
    });
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
}

async function deleteRole(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json(ApiResponse.error("无效的角色ID", 400));
    }

    const roleId = parseId(req.params.id);

    const existingRole = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!existingRole) {
      return res.status(404).json(ApiResponse.error("角色不存在", 404));
    }

    const usersWithRole = await prisma.user.count({
      where: { roleId },
    });

    if (usersWithRole > 0) {
      return res
        .status(400)
        .json(ApiResponse.error("该角色下有用户，无法删除", 400));
    }

    await prisma.rolePermission.deleteMany({
      where: { roleId },
    });

    await prisma.role.delete({
      where: { id: roleId },
    });

    return res.status(200).json(ApiResponse.success(null, "删除成功"));
  } catch (error) {
    logRoleError("DELETE /api/role/:id", error, {
      params: req.params,
      body: req.body,
    });
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
}

router.post("/list", listRoles);
router.get("/:id", getRoleById);
router.post("/", createRole);
router.put("/:id", updateRole);
router.delete("/:id", deleteRole);

module.exports = router;
module.exports.normalizeStatus = normalizeStatus;
module.exports.getRoleById = getRoleById;
module.exports.createRole = createRole;
module.exports.updateRole = updateRole;
module.exports.deleteRole = deleteRole;
