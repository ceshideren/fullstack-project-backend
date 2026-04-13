const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testCreateRole() {
  const uniqueCode = 'test_role_' + Date.now();
  console.log(`Testing role creation with code: ${uniqueCode}`);
  
  try {
    // 模拟路由中的逻辑
    const role = await prisma.$transaction(async (tx) => {
      const newRole = await tx.role.create({
        data: {
          name: 'Test Role',
          code: uniqueCode,
          description: 'A test role',
          status: 1,
        },
      });

      const permissionIds = [1, 2]; // 假设这些 ID 存在
      
      for (const permissionId of permissionIds) {
        await tx.rolePermission.create({
          data: {
            roleId: newRole.id,
            permissionId: parseInt(permissionId),
          },
        });
      }

      return newRole;
    });

    console.log('Role created successfully:', JSON.stringify(role, null, 2));
    
    // 清理测试数据
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.role.delete({ where: { id: role.id } });
    console.log('Test data cleaned up.');
    
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testCreateRole();
