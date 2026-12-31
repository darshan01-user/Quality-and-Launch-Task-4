
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports = async () => {
  await prisma.enrollment.deleteMany({
    where: {
      student: { email: 'student-test@example.com' }
    }
  });

  await prisma.student.deleteMany({
    where: {
      email: 'student-test@example.com'
    }
  });

  await prisma.$disconnect();
};
