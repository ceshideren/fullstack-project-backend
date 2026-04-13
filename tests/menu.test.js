const request = require('supertest');
const express = require('express');
const router = require('../src/routes/menus');
const prisma = require('../src/lib/prisma');
const ApiResponse = require('../src/utils/response');

// Mock prisma client
jest.mock('../src/lib/prisma', () => ({
  menu: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
    delete: jest.fn(),
  },
}));

// Mock authMiddleware
jest.mock('../src/middlewares/auth', () => (req, res, next) => {
  req.user = { id: 1, username: 'testuser' }; // Mock authenticated user
  next();
});

const app = express();
app.use(express.json());
app.use('/menus', router);

describe('Menu API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /menus/list', () => {
    test('should return menu tree when keyword is "首页"', async () => {
      const mockMenus = [
        { id: 1, name: '首页', path: '/', icon: 'home', component: 'Layout', sort: 0, parentId: null, status: 1 },
        { id: 2, name: '系统管理', path: '/system', icon: 'setting', component: 'Layout', sort: 1, parentId: null, status: 1 },
        { id: 3, name: '用户管理', path: '/system/user', icon: 'user', component: 'User', sort: 0, parentId: 2, status: 1 },
      ];

      prisma.menu.findMany.mockResolvedValueOnce([mockMenus[0]]); // Only return '首页' for this test case

      const res = await request(app)
        .post('/menus/list')
        .send({ keyword: '首页' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.code).toEqual(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toEqual('首页');
      expect(prisma.menu.findMany).toHaveBeenCalledWith({
        where: { name: { contains: '首页', mode: 'insensitive' } },
        orderBy: { sort: 'asc' },
      });
    });

    test('should return all menus when keyword is empty', async () => {
      const mockMenus = [
        { id: 1, name: '首页', path: '/', icon: 'home', component: 'Layout', sort: 0, parentId: null, status: 1 },
        { id: 2, name: '系统管理', path: '/system', icon: 'setting', component: 'Layout', sort: 1, parentId: null, status: 1 },
      ];
      prisma.menu.findMany.mockResolvedValueOnce(mockMenus);

      const res = await request(app)
        .post('/menus/list')
        .send({ keyword: '' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.code).toEqual(200);
      expect(res.body.data).toHaveLength(2);
      expect(prisma.menu.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { sort: 'asc' },
      });
    });

    test('should return all menus when keyword is null', async () => {
      const mockMenus = [
        { id: 1, name: '首页', path: '/', icon: 'home', component: 'Layout', sort: 0, parentId: null, status: 1 },
        { id: 2, name: '系统管理', path: '/system', icon: 'setting', component: 'Layout', sort: 1, parentId: null, status: 1 },
      ];
      prisma.menu.findMany.mockResolvedValueOnce(mockMenus);

      const res = await request(app)
        .post('/menus/list')
        .send({ keyword: null });

      expect(res.statusCode).toEqual(200);
      expect(res.body.code).toEqual(200);
      expect(res.body.data).toHaveLength(2);
      expect(prisma.menu.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { sort: 'asc' },
      });
    });

    test('should return empty array when no matching menus found', async () => {
      prisma.menu.findMany.mockResolvedValueOnce([]);

      const res = await request(app)
        .post('/menus/list')
        .send({ keyword: '不存在的菜单' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.code).toEqual(200);
      expect(res.body.data).toHaveLength(0);
      expect(prisma.menu.findMany).toHaveBeenCalledWith({
        where: { name: { contains: '不存在的菜单', mode: 'insensitive' } },
        orderBy: { sort: 'asc' },
      });
    });

    test('should handle special characters in keyword', async () => {
      const mockMenus = [
        { id: 1, name: '菜单-特殊', path: '/', icon: 'home', component: 'Layout', sort: 0, parentId: null, status: 1 },
      ];
      prisma.menu.findMany.mockResolvedValueOnce(mockMenus);

      const res = await request(app)
        .post('/menus/list')
        .send({ keyword: '菜单-特殊' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.code).toEqual(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toEqual('菜单-特殊');
      expect(prisma.menu.findMany).toHaveBeenCalledWith({
        where: { name: { contains: '菜单-特殊', mode: 'insensitive' } },
        orderBy: { sort: 'asc' },
      });
    });

    test('should return menu tree with correct structure', async () => {
      const mockMenus = [
        { id: 1, name: '首页', path: '/', icon: 'home', component: 'Layout', sort: 0, parentId: null, status: 1 },
        { id: 2, name: '系统管理', path: '/system', icon: 'setting', component: 'Layout', sort: 1, parentId: null, status: 1 },
        { id: 3, name: '用户管理', path: '/system/user', icon: 'user', component: 'User', sort: 0, parentId: 2, status: 1 },
        { id: 4, name: '角色管理', path: '/system/role', icon: 'role', component: 'Role', sort: 1, parentId: 2, status: 1 },
      ];
      prisma.menu.findMany.mockResolvedValueOnce(mockMenus);

      const res = await request(app)
        .post('/menus/list')
        .send({});

      expect(res.statusCode).toEqual(200);
      expect(res.body.code).toEqual(200);
      expect(res.body.data).toHaveLength(2); // 首页 and 系统管理
      expect(res.body.data[0].name).toEqual('首页');
      expect(res.body.data[0].children).toHaveLength(0);
      expect(res.body.data[1].name).toEqual('系统管理');
      expect(res.body.data[1].children).toHaveLength(2); // 用户管理 and 角色管理
      expect(res.body.data[1].children[0].name).toEqual('用户管理');
      expect(res.body.data[1].children[1].name).toEqual('角色管理');
    });

    test('should return 500 on server error', async () => {
      prisma.menu.findMany.mockRejectedValueOnce(new Error('Database error'));

      const res = await request(app)
        .post('/menus/list')
        .send({ keyword: '首页' });

      expect(res.statusCode).toEqual(500);
      expect(res.body.code).toEqual(500);
      expect(res.body.message).toEqual('服务器内部错误');
    });
  });
});
