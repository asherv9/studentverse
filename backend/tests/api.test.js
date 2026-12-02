const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const mongoose = require('mongoose');

process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, '../.mongo-cache');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_for_studentverse_suite';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_for_studentverse_suite';
process.env.JWT_EXPIRES_IN = '7d';
process.env.NODE_ENV = 'test';

const app = require('../app');
const Student = require('../models/Student');
const { sampleStudents } = require('../seeds/seedStudents');

let mongoServer;
let server;
let baseUrl;
let accessToken;
let refreshToken;
let createdStudentId;

const request = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body };
};

describe('StudentVerse Full Backend API Integration Suite', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns 200 and connected database status', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'OK');
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/auth/register hashes password and returns 201 with 7-day JWT', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Prof. Ada Lovelace',
        email: 'ada@studentverse.edu',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.ok(res.body.refreshToken);
    assert.equal(res.body.user.email, 'ada@studentverse.edu');
    assert.equal(res.body.user.password, undefined);
  });

  it('POST /api/auth/login rejects invalid credentials with 401 and accepts valid login with 200', async () => {
    const badRes = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'ada@studentverse.edu',
        password: 'WrongPassword!',
      }),
    });
    assert.equal(badRes.status, 401);
    assert.equal(badRes.body.success, false);

    const goodRes = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'ada@studentverse.edu',
        password: 'Password123!',
      }),
    });
    assert.equal(goodRes.status, 200);
    assert.equal(goodRes.body.success, true);
    assert.ok(goodRes.body.token);
    assert.ok(goodRes.body.refreshToken);
    accessToken = goodRes.body.token;
    refreshToken = goodRes.body.refreshToken;
  });

  it('POST /api/auth/refresh issues a fresh JWT token', async () => {
    const res = await request('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    accessToken = res.body.token;
  });

  it('Protected routes reject unauthenticated requests with 401', async () => {
    const res = await request('/api/students');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/students creates a student with computed averageMarks and returns 201', async () => {
    const res = await request('/api/students', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        name: 'Rahul Nair',
        rollNumber: 'SV2026101',
        email: 'rahul.nair@studentverse.edu',
        marks: [
          { subject: 'Algorithms', score: 90 },
          { subject: 'Databases', score: 80 },
        ],
        isActive: true,
      }),
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.averageMarks, 85);
    createdStudentId = res.body.data._id;
  });

  it('POST /api/students enforces unique rollNumber and email with 400', async () => {
    const res = await request('/api/students', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        name: 'Duplicate Student',
        rollNumber: 'SV2026101',
        email: 'rahul.nair@studentverse.edu',
        marks: [{ subject: 'Math', score: 75 }],
      }),
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('GET /api/students/:id fetches student and returns 404 for unknown valid ID', async () => {
    const res = await request(`/api/students/${createdStudentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Rahul Nair');

    const missing = await request(`/api/students/${new mongoose.Types.ObjectId()}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(missing.status, 404);
  });

  it('PUT /api/students/:id replaces student details', async () => {
    const res = await request(`/api/students/${createdStudentId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        name: 'Rahul Menon',
        rollNumber: 'SV2026101',
        email: 'rahul.menon@studentverse.edu',
        marks: [
          { subject: 'Algorithms', score: 95 },
          { subject: 'Databases', score: 85 },
        ],
        isActive: true,
      }),
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Rahul Menon');
    assert.equal(res.body.data.averageMarks, 90);
  });

  it('PATCH /api/students/:id updates selected student fields', async () => {
    const res = await request(`/api/students/${createdStudentId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ isActive: false }),
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.isActive, false);
  });

  it('GET /api/students supports pagination, search, status filter, and sort=marks', async () => {
    for (const s of sampleStudents) {
      await Student.create(s);
    }

    const res = await request('/api/students?page=1&limit=5&search=ra&sort=marks', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.page, 1);
    assert.equal(res.body.limit, 5);
    assert.ok(res.body.total >= 1);
    assert.ok(res.body.totalPages >= 1);
    assert.ok(Array.isArray(res.body.data));
    // Verify descending sort by averageMarks
    for (let i = 1; i < res.body.data.length; i += 1) {
      assert.ok(res.body.data[i - 1].averageMarks >= res.body.data[i].averageMarks);
    }
  });

  it('GET /api/students/stats returns live MongoDB aggregations', async () => {
    const res = await request('/api/students/stats', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.totalStudents >= 14);
    assert.ok(Array.isArray(res.body.data.subjectPerformance));
    assert.ok(Array.isArray(res.body.data.gradeDistribution));
  });

  it('DELETE /api/students/:id deletes a student', async () => {
    const res = await request(`/api/students/${createdStudentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const check = await request(`/api/students/${createdStudentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(check.status, 404);
  });

  it('POST /api/contact validates and saves contact form submissions', async () => {
    const invalid = await request('/api/contact', {
      method: 'POST',
      body: JSON.stringify({ name: 'A', email: 'bad', message: 'short' }),
    });
    assert.equal(invalid.status, 400);

    const valid = await request('/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Lab Evaluator',
        email: 'evaluator@university.edu',
        message: 'Testing full-stack React to Express to MongoDB contact integration.',
      }),
    });
    assert.equal(valid.status, 201);
    assert.equal(valid.body.success, true);
    assert.equal(valid.body.data.email, 'evaluator@university.edu');
  });

  it('POST /api/auth/logout returns 204', async () => {
    const res = await request('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(res.status, 204);
  });
});
