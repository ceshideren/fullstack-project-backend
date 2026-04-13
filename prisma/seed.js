const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  await prisma.rolePermission.deleteMany()
  await prisma.user.deleteMany()
  await prisma.menu.deleteMany()
  await prisma.permission.deleteMany()
  await prisma.role.deleteMany()

  console.log('Cleared existing data')

  const roles = await prisma.role.createManyAndReturn({
    data: [
      { name: '超级管理员', code: 'super_admin', description: '系统最高权限', status: 1 },
      { name: '管理员', code: 'admin', description: '普通管理员', status: 1 },
      { name: '普通用户', code: 'user', description: '普通用户', status: 1 }
    ]
  })

  console.log(`Created ${roles.length} roles`)

  const permissions = await prisma.permission.createManyAndReturn({
    data: [
      { name: '用户管理', code: 'user:list' },
      { name: '查看用户', code: 'user:read' },
      { name: '创建用户', code: 'user:create' },
      { name: '更新用户', code: 'user:update' },
      { name: '删除用户', code: 'user:delete' }
    ]
  })

  console.log(`Created ${permissions.length} permissions`)

  await prisma.rolePermission.createMany({
    data: permissions.map(permission => ({
      roleId: roles[0].id,
      permissionId: permission.id
    }))
  })

  console.log('Assigned all permissions to super_admin')

  const passwordHash = await bcrypt.hash('123456', 10)

  await prisma.user.create({
    data: {
      username: 'admin',
      nickname: '管理员',
      passwordHash,
      email: 'admin@example.com',
      roleId: roles[0].id,
      status: 1,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
    }
  })

  console.log('Created admin user')

  await prisma.menu.createMany({
    data: [
      { name: '首页', path: '/dashboard', icon: 'grid-outline', component: '/views/Dashboard.vue', sort: 1 },
      { name: '用户管理', path: '/user', icon: 'people-outline', component: '/views/User.vue', sort: 2 },
      { name: '角色管理', path: '/role', icon: 'shield-checkmark-outline', component: '/views/Role.vue', sort: 3 },
      { name: '菜单管理', path: '/menu', icon: 'menu-outline', component: '/views/Menu.vue', sort: 4 }
    ]
  })

  console.log('Created menu items')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
