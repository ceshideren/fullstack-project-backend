/*
 * @Author: Donghao Chen
 * @LastEditors: Donghao Chen
 * @Description:
 */
const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const ApiResponse = require("../utils/response");
const authMiddleware = require("../middlewares/auth");

router.use(authMiddleware);

router.get("/info", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { name: true } },
      },
    });

    if (!user) {
      return res.status(404).json(ApiResponse.error("用户不存在", 404));
    }

    return res.status(200).json(
      ApiResponse.success(
        {
          ...user,
          role: user.role?.name,
        },
        "获取成功",
      ),
    );
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.get("/list", async (req, res) => {
  try {
    const { keyword, status, page = 1, pageSize = 10 } = req.query;

    const pageNum = parseInt(page);
    const pageSizeNum = parseInt(pageSize);
    const skip = (pageNum - 1) * pageSizeNum;

    const where = {};

    if (keyword) {
      where.OR = [
        { username: { contains: keyword, mode: "insensitive" } },
        { nickname: { contains: keyword, mode: "insensitive" } },
      ];
    }

    if (status !== undefined && status !== "") {
      where.status = parseInt(status);
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: pageSizeNum,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          username: true,
          nickname: true,
          email: true,
          phone: true,
          avatar: true,
          roleId: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          role: { select: { name: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const formattedUsers = users.map((user) => ({
      ...user,
      role: user.role?.name,
    }));

    return res
      .status(200)
      .json(
        ApiResponse.paginated(
          formattedUsers,
          total,
          pageNum,
          pageSizeNum,
          "获取成功",
        ),
      );
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { name: true } },
      },
    });

    if (!user) {
      return res.status(404).json(ApiResponse.error("用户不存在", 404));
    }

    return res.status(200).json(
      ApiResponse.success(
        {
          ...user,
          role: user.role?.name,
        },
        "获取成功",
      ),
    );
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.post("/", async (req, res) => {
  try {
    const { username, nickname, email, phone, avatar, roleId, status } =
      req.body;

    if (!username || !nickname) {
      return res.status(400).json(ApiResponse.error("缺少必需参数", 400));
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, email ? { email } : undefined].filter(Boolean),
      },
    });

    if (existingUser) {
      return res.status(400).json(ApiResponse.error("用户名或邮箱已存在", 400));
    }

    const bcrypt = require("bcryptjs");
    const defaultPassword = "123456";
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const user = await prisma.user.create({
      data: {
        username,
        nickname,
        passwordHash,
        email,
        phone,
        avatar,
        roleId,
        status: status ?? 1,
      },
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(201).json(ApiResponse.success(user, "创建成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { nickname, email, phone, avatar, roleId, status } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
    });

    if (!existingUser) {
      return res.status(404).json(ApiResponse.error("用户不存在", 404));
    }

    const updateData = {};

    if (nickname !== undefined) updateData.nickname = nickname;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (roleId !== undefined) updateData.roleId = roleId;
    if (status !== undefined) updateData.status = status;

    const user = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: updateData,
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json(ApiResponse.success(user, "更新成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    if (userId === req.user.id) {
      return res
        .status(400)
        .json(ApiResponse.error("不能删除当前登录用户", 400));
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return res.status(404).json(ApiResponse.error("用户不存在", 404));
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return res.status(200).json(ApiResponse.success(null, "删除成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

router.post("/changepassword", async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json(ApiResponse.error("缺少必需参数", 400));
    }

    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json(ApiResponse.error("两次输入的新密码不一致", 400));
    }

    if (newPassword.length < 8) {
      return res.status(400).json(ApiResponse.error("新密码长度至少8位", 400));
    }

    if (
      !/[a-z]/.test(newPassword) ||
      !/[A-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      return res
        .status(400)
        .json(ApiResponse.error("新密码必须包含大小写字母和数字", 400));
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return res.status(404).json(ApiResponse.error("用户不存在", 404));
    }

    const bcrypt = require("bcryptjs");
    const isOldPasswordValid = await bcrypt.compare(
      oldPassword,
      user.passwordHash,
    );

    if (!isOldPasswordValid) {
      return res.status(400).json(ApiResponse.error("旧密码错误", 400));
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash: newPasswordHash },
    });

    return res.status(200).json(ApiResponse.success(null, "密码修改成功"));
  } catch (error) {
    console.error(error);
    return res.status(500).json(ApiResponse.error("服务器内部错误", 500));
  }
});

module.exports = router;
