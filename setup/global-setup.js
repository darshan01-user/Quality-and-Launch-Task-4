require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { testStudent, testCourse } = require('../fixtures/test-data');

const prisma = new PrismaClient();

module.exports = async () => {
  process.env.NODE_ENV = process.env.NODE_ENV || 'test';

  if (process.env.NODE_ENV !== 'test') {
    throw new Error('Test environment required');
  }

  await prisma.$connect();

  // 1. Clean up previous test records
  await prisma.enrollment.deleteMany({
    where: {
      student: { email: testStudent.email }
    }
  });

  await prisma.student.deleteMany({
    where: {
      email: testStudent.email
    }
  });

  // 2. Ensure at least one course exists for enrollment tests
  const existingCourse = await prisma.course.findFirst({
    where: { title: testCourse.title }
  });

  if (!existingCourse) {
    await prisma.course.create({
      data: {
        title: testCourse.title,
        examType: testCourse.examType,
        fee: testCourse.fee
      }
    });
  }

  await prisma.$disconnect();
};