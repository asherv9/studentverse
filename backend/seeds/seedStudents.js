require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Student = require('../models/Student');
const User = require('../models/User');

const sampleStudents = [
  {
    name: 'Aarav Sharma',
    rollNumber: 'SV2026001',
    email: 'aarav.sharma@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 94 },
      { subject: 'Database Systems', score: 91 },
      { subject: 'Web Architecture', score: 96 },
      { subject: 'Machine Learning', score: 89 },
    ],
    enrolledAt: new Date('2026-08-12T09:00:00Z'),
    isActive: true,
  },
  {
    name: 'Diya Patel',
    rollNumber: 'SV2026002',
    email: 'diya.patel@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 88 },
      { subject: 'Database Systems', score: 93 },
      { subject: 'Web Architecture', score: 90 },
      { subject: 'Machine Learning', score: 92 },
    ],
    enrolledAt: new Date('2026-08-18T10:30:00Z'),
    isActive: true,
  },
  {
    name: 'Rohan Verma',
    rollNumber: 'SV2026003',
    email: 'rohan.verma@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 76 },
      { subject: 'Database Systems', score: 81 },
      { subject: 'Web Architecture', score: 79 },
      { subject: 'Machine Learning', score: 74 },
    ],
    enrolledAt: new Date('2026-09-02T11:00:00Z'),
    isActive: true,
  },
  {
    name: 'Ananya Iyer',
    rollNumber: 'SV2026004',
    email: 'ananya.iyer@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 97 },
      { subject: 'Database Systems', score: 95 },
      { subject: 'Web Architecture', score: 94 },
      { subject: 'Machine Learning', score: 98 },
    ],
    enrolledAt: new Date('2026-09-10T09:15:00Z'),
    isActive: true,
  },
  {
    name: 'Kabir Malhotra',
    rollNumber: 'SV2026005',
    email: 'kabir.malhotra@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 62 },
      { subject: 'Database Systems', score: 58 },
      { subject: 'Web Architecture', score: 65 },
      { subject: 'Machine Learning', score: 60 },
    ],
    enrolledAt: new Date('2026-09-19T14:20:00Z'),
    isActive: false,
  },
  {
    name: 'Meera Nair',
    rollNumber: 'SV2026006',
    email: 'meera.nair@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 85 },
      { subject: 'Database Systems', score: 87 },
      { subject: 'Web Architecture', score: 91 },
      { subject: 'Machine Learning', score: 84 },
    ],
    enrolledAt: new Date('2026-10-03T08:45:00Z'),
    isActive: true,
  },
  {
    name: 'Vikram Singh',
    rollNumber: 'SV2026007',
    email: 'vikram.singh@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 71 },
      { subject: 'Database Systems', score: 68 },
      { subject: 'Web Architecture', score: 74 },
      { subject: 'Machine Learning', score: 70 },
    ],
    enrolledAt: new Date('2026-10-14T13:10:00Z'),
    isActive: true,
  },
  {
    name: 'Zara Khan',
    rollNumber: 'SV2026008',
    email: 'zara.khan@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 91 },
      { subject: 'Database Systems', score: 89 },
      { subject: 'Web Architecture', score: 93 },
      { subject: 'Machine Learning', score: 90 },
    ],
    enrolledAt: new Date('2026-10-25T16:00:00Z'),
    isActive: true,
  },
  {
    name: 'Aditya Rao',
    rollNumber: 'SV2026009',
    email: 'aditya.rao@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 54 },
      { subject: 'Database Systems', score: 59 },
      { subject: 'Web Architecture', score: 52 },
      { subject: 'Machine Learning', score: 56 },
    ],
    enrolledAt: new Date('2026-11-02T09:30:00Z'),
    isActive: false,
  },
  {
    name: 'Neha Kulkarni',
    rollNumber: 'SV2026010',
    email: 'neha.kulkarni@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 83 },
      { subject: 'Database Systems', score: 86 },
      { subject: 'Web Architecture', score: 88 },
      { subject: 'Machine Learning', score: 85 },
    ],
    enrolledAt: new Date('2026-11-11T10:15:00Z'),
    isActive: true,
  },
  {
    name: 'Siddharth Joshi',
    rollNumber: 'SV2026011',
    email: 'siddharth.joshi@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 79 },
      { subject: 'Database Systems', score: 82 },
      { subject: 'Web Architecture', score: 77 },
      { subject: 'Machine Learning', score: 80 },
    ],
    enrolledAt: new Date('2026-11-19T12:00:00Z'),
    isActive: true,
  },
  {
    name: 'Priya Menon',
    rollNumber: 'SV2026012',
    email: 'priya.menon@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 92 },
      { subject: 'Database Systems', score: 94 },
      { subject: 'Web Architecture', score: 95 },
      { subject: 'Machine Learning', score: 91 },
    ],
    enrolledAt: new Date('2026-11-26T15:40:00Z'),
    isActive: true,
  },
  {
    name: 'Arjun Deshmukh',
    rollNumber: 'SV2026013',
    email: 'arjun.deshmukh@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 69 },
      { subject: 'Database Systems', score: 73 },
      { subject: 'Web Architecture', score: 71 },
      { subject: 'Machine Learning', score: 67 },
    ],
    enrolledAt: new Date('2026-11-29T11:20:00Z'),
    isActive: true,
  },
  {
    name: 'Ishita Bose',
    rollNumber: 'SV2026014',
    email: 'ishita.bose@studentverse.edu',
    marks: [
      { subject: 'Algorithms', score: 87 },
      { subject: 'Database Systems', score: 84 },
      { subject: 'Web Architecture', score: 89 },
      { subject: 'Machine Learning', score: 88 },
    ],
    enrolledAt: new Date('2026-12-01T09:10:00Z'),
    isActive: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Student.deleteMany({});
    const createdStudents = await Student.insertMany(sampleStudents);
    // Ensure averageMarks is computed for insertMany records
    await Promise.all(createdStudents.map((doc) => doc.save()));

    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@studentverse.edu';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'StudentVerse@2026';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Dr. Elena Vance',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        department: 'AI & Software Engineering Lab',
      });
    }

    console.log(`Seeded ${createdStudents.length} students successfully.`);
    console.log(`Demo admin account ready: ${adminEmail}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { sampleStudents };
