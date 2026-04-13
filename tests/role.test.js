jest.mock("../src/lib/prisma", () => ({
  role: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  rolePermission: {
    create: jest.fn(),
    deleteMany: jest.fn(),
  },
  user: {
    count: jest.fn(),
  },
  $transaction: jest.fn(),
}));

const prisma = require("../src/lib/prisma");
const {
  normalizeStatus,
  getRoleById,
  updateRole,
} = require("../src/routes/roles");

function createMockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("Role status normalization", () => {
  test("should keep numeric status", () => {
    expect(normalizeStatus(1)).toBe(1);
    expect(normalizeStatus(0)).toBe(0);
  });

  test("should convert boolean status to numeric", () => {
    expect(normalizeStatus(true)).toBe(1);
    expect(normalizeStatus(false)).toBe(0);
  });

  test("should convert string status to numeric", () => {
    expect(normalizeStatus("1")).toBe(1);
    expect(normalizeStatus("0")).toBe(0);
  });

  test("should fall back to default for invalid value", () => {
    expect(normalizeStatus("invalid", 1)).toBe(1);
  });
});

describe("GET /api/role/:id", () => {
  test("should return 200 when role exists", async () => {
    const req = {
      params: { id: "3" },
      body: {},
    };
    const res = createMockRes();

    prisma.role.findUnique.mockResolvedValue({
      id: 3,
      name: "普通用户",
      code: "user",
      description: "普通用户",
      status: 1,
      rolePermissions: [
        {
          permissionId: 1,
        },
      ],
    });

    await getRoleById(req, res);

    expect(prisma.role.findUnique).toHaveBeenCalledWith({
      where: { id: 3 },
      include: {
        rolePermissions: true,
      },
    });

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.code).toBe(200);
    expect(payload.data.id).toBe(3);
    expect(payload.data.permissionIds).toHaveLength(1);
    expect(payload.data.permissionIds[0]).toBe(1);
  });

  test("should return 404 when role does not exist", async () => {
    const req = {
      params: { id: "99" },
      body: {},
    };
    const res = createMockRes();

    prisma.role.findUnique.mockResolvedValue(null);

    await getRoleById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    const payload = res.json.mock.calls[0][0];
    expect(payload.code).toBe(404);
  });

  test("should return 400 for invalid id", async () => {
    const req = {
      params: { id: "abc" },
      body: {},
    };
    const res = createMockRes();

    await getRoleById(req, res);

    expect(prisma.role.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const payload = res.json.mock.calls[0][0];
    expect(payload.code).toBe(400);
  });
});

describe("PUT /api/role/:id", () => {
  test("should update role with boolean status and return 200", async () => {
    const req = {
      params: { id: "3" },
      body: {
        name: "普通用户",
        description: "普通用户2",
        status: true,
        permissionIds: [],
      },
    };
    const res = createMockRes();

    const existingRole = {
      id: 3,
      name: "普通用户",
      code: "user",
      description: "普通用户",
      status: 1,
    };

    prisma.role.findUnique.mockResolvedValue(existingRole);

    let capturedUpdateData;

    prisma.$transaction.mockImplementation(async (cb) => {
      const tx = {
        role: {
          update: jest.fn().mockImplementation(async (args) => {
            capturedUpdateData = args.data;
            return {
              ...existingRole,
              ...args.data,
            };
          }),
        },
        rolePermission: {
          deleteMany: jest.fn().mockResolvedValue(undefined),
          create: jest.fn().mockResolvedValue(undefined),
        },
      };
      return cb(tx);
    });

    await updateRole(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.code).toBe(200);
    expect(payload.data.id).toBe(3);
    expect(payload.data.name).toBe("普通用户");
    expect(payload.data.description).toBe("普通用户2");
    expect(capturedUpdateData.status).toBe(1);
  });

  test("should return 404 when updating non-existing role", async () => {
    const req = {
      params: { id: "99" },
      body: {
        name: "不存在角色",
        status: true,
      },
    };
    const res = createMockRes();

    prisma.role.findUnique.mockResolvedValue(null);

    await updateRole(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    const payload = res.json.mock.calls[0][0];
    expect(payload.code).toBe(404);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test("should return 400 for invalid id when updating", async () => {
    const req = {
      params: { id: "invalid" },
      body: {
        name: "无效角色",
        status: true,
      },
    };
    const res = createMockRes();

    await updateRole(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    const payload = res.json.mock.calls[0][0];
    expect(payload.code).toBe(400);
    expect(prisma.role.findUnique).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
