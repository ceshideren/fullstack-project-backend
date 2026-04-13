const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const ApiResponse = require("../utils/response");
const authMiddleware = require("../middlewares/auth");

router.use(authMiddleware);

router.post("/list", async (req, res) => {
  try {
    const { keyword } = req.body;
    const menus = await prisma.menu.findMany({
      where: keyword
        ? { name: { contains: keyword.trim(), mode: "insensitive" } }
        : {},
      orderBy: { sort: "asc" },
    });

    const menuTree = buildMenuTree(menus);

    return res.status(200).json(ApiResponse.success(menuTree, "获取成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

function buildMenuTree(menus, parentId = null) {
  return menus
    .filter((menu) => menu.parentId === parentId)
    .map((menu) => ({
      ...menu,
      children: buildMenuTree(menus, menu.id),
    }));
}

router.get("/:id", async (req, res) => {
  try {
    const menu = await prisma.menu.findUnique({
      where: { id: parseInt(req.params.id) },
    });

    if (!menu) {
      return res.status(404).json(ApiResponse.error("菜单不存在", 404));
    }

    return res.status(200).json(ApiResponse.success(menu, "获取成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, path, icon, component, sort, parentId, status } = req.body;

    if (!name) {
      return res.status(400).json(ApiResponse.error("菜单名称不能为空", 400));
    }

    if (parentId) {
      const parentMenu = await prisma.menu.findUnique({
        where: { id: parentId },
      });

      if (!parentMenu) {
        return res.status(400).json(ApiResponse.error("父菜单不存在", 400));
      }
    }

    const menu = await prisma.menu.create({
      data: {
        name,
        path,
        icon,
        component,
        sort: sort ?? 0,
        parentId,
        status: status ?? 1,
      },
    });

    return res.status(201).json(ApiResponse.success(menu, "创建成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, path, icon, component, sort, parentId, status } = req.body;

    const existingMenu = await prisma.menu.findUnique({
      where: { id: parseInt(req.params.id) },
    });

    if (!existingMenu) {
      return res.status(404).json(ApiResponse.error("菜单不存在", 404));
    }

    if (parentId === parseInt(req.params.id)) {
      return res
        .status(400)
        .json(ApiResponse.error("不能将自己设为父菜单", 400));
    }

    if (parentId) {
      const hasCircularReference = await checkCircularReference(
        parseInt(req.params.id),
        parentId,
      );
      if (hasCircularReference) {
        return res.status(400).json(ApiResponse.error("不能创建循环引用", 400));
      }
    }

    const menu = await prisma.menu.update({
      where: { id: parseInt(req.params.id) },
      data: {
        name,
        path,
        icon,
        component,
        sort,
        parentId,
        status,
      },
    });

    return res.status(200).json(ApiResponse.success(menu, "更新成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

async function checkCircularReference(menuId, newParentId) {
  let currentId = newParentId;
  const visited = new Set();

  while (currentId !== null) {
    if (visited.has(currentId)) return true;
    visited.add(currentId);

    const menu = await prisma.menu.findUnique({
      where: { id: currentId },
      select: { parentId: true },
    });

    if (!menu) return false;
    if (menu.parentId === menuId) return true;

    currentId = menu.parentId;
  }

  return false;
}

router.delete("/:id", async (req, res) => {
  try {
    const menuId = parseInt(req.params.id);

    const existingMenu = await prisma.menu.findUnique({
      where: { id: menuId },
    });

    if (!existingMenu) {
      return res.status(404).json(ApiResponse.error("菜单不存在", 404));
    }

    const childrenCount = await prisma.menu.count({
      where: { parentId: menuId },
    });

    if (childrenCount > 0) {
      return res
        .status(400)
        .json(ApiResponse.error("该菜单下有子菜单，无法删除", 400));
    }

    await prisma.menu.delete({
      where: { id: menuId },
    });

    return res.status(200).json(ApiResponse.success(null, "删除成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

module.exports = router;
