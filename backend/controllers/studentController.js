const Student = require('../models/Student');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const resolveSortOption = (sortParam = 'enrolledAt', orderParam = 'desc') => {
  const dir = orderParam === 'asc' ? 1 : -1;
  switch (sortParam) {
    case 'marks':
      return { averageMarks: orderParam === 'asc' ? 1 : -1, createdAt: -1 };
    case '-marks':
    case 'marks_desc':
      return { averageMarks: -1, createdAt: -1 };
    case 'marks_asc':
      return { averageMarks: 1, createdAt: -1 };
    case 'name':
      return { name: orderParam === 'desc' ? -1 : 1 };
    case '-name':
      return { name: -1 };
    case 'rollNumber':
      return { rollNumber: orderParam === 'desc' ? -1 : 1 };
    case 'enrolledAt':
      return { enrolledAt: dir, createdAt: dir };
    default:
      return { createdAt: -1 };
  }
};

/**
 * @desc    Fetch paginated, searchable, filterable, sortable students
 * @route   GET /api/students
 * @access  Private
 */
const getStudents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || 'all').toLowerCase();
    const sort = req.query.sort || 'enrolledAt';
    const order = (req.query.order || 'desc').toLowerCase();

    const filter = {};

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { rollNumber: regex }, { email: regex }];
    }

    if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    }

    const sortObj = resolveSortOption(sort, order);
    const skip = (page - 1) * limit;

    const [students, total] = await Promise.all([
      Student.find(filter).sort(sortObj).skip(skip).limit(limit),
      Student.countDocuments(filter),
    ]);

    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return res.status(200).json({
      success: true,
      data: students,
      total,
      page,
      limit,
      totalPages,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Aggregate dashboard statistics and analytics from MongoDB
 * @route   GET /api/students/stats
 * @access  Private
 */
const getStudentStats = async (_req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalStudents,
      activeStudents,
      recentRegistrations,
      avgAggregation,
      gradeDistributionAgg,
      subjectPerformanceAgg,
      enrollmentTrendAgg,
      topPerformers,
      recentActivity,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ isActive: true }),
      Student.countDocuments({ enrolledAt: { $gte: thirtyDaysAgo } }),
      Student.aggregate([
        {
          $group: {
            _id: null,
            avgMarks: { $avg: '$averageMarks' },
            highestMarks: { $max: '$averageMarks' },
            lowestMarks: { $min: '$averageMarks' },
          },
        },
      ]),
      Student.aggregate([
        {
          $bucket: {
            groupBy: '$averageMarks',
            boundaries: [0, 60, 75, 90, 101],
            default: 'Other',
            output: { count: { $sum: 1 } },
          },
        },
      ]),
      Student.aggregate([
        { $unwind: '$marks' },
        {
          $group: {
            _id: '$marks.subject',
            averageScore: { $avg: '$marks.score' },
            maxScore: { $max: '$marks.score' },
            minScore: { $min: '$marks.score' },
            count: { $sum: 1 },
          },
        },
        { $sort: { averageScore: -1 } },
      ]),
      Student.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$enrolledAt' },
              month: { $month: '$enrolledAt' },
            },
            count: { $sum: 1 },
            avgScore: { $avg: '$averageMarks' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Student.find().sort({ averageMarks: -1 }).limit(5),
      Student.find().sort({ updatedAt: -1 }).limit(6),
    ]);

    const inactiveStudents = totalStudents - activeStudents;
    const avgSummary = avgAggregation[0] || {
      avgMarks: 0,
      highestMarks: 0,
      lowestMarks: 0,
    };

    const bucketLabels = {
      0: 'Below 60%',
      60: '60% - 74%',
      75: '75% - 89%',
      90: '90% - 100%',
    };

    const gradeDistribution = [0, 60, 75, 90].map((boundary) => {
      const found = gradeDistributionAgg.find((b) => b._id === boundary);
      return {
        range: bucketLabels[boundary],
        count: found ? found.count : 0,
      };
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const enrollmentTrend = enrollmentTrendAgg.map((item) => ({
      period: `${monthNames[(item._id.month || 1) - 1]} ${item._id.year}`,
      students: item.count,
      averageMarks: Number((item.avgScore || 0).toFixed(1)),
    }));

    const subjectPerformance = subjectPerformanceAgg.map((item) => ({
      subject: item._id,
      averageScore: Number((item.averageScore || 0).toFixed(1)),
      maxScore: item.maxScore,
      minScore: item.minScore,
      count: item.count,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        inactiveStudents,
        averageMarks: Number((avgSummary.avgMarks || 0).toFixed(2)),
        highestMarks: Number((avgSummary.highestMarks || 0).toFixed(2)),
        lowestMarks: Number((avgSummary.lowestMarks || 0).toFixed(2)),
        recentRegistrations,
        statusDistribution: [
          { name: 'Active', value: activeStudents },
          { name: 'Inactive', value: inactiveStudents },
        ],
        gradeDistribution,
        subjectPerformance,
        enrollmentTrend,
        topPerformers,
        recentActivity,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Fetch single student by ID
 * @route   GET /api/students/:id
 * @access  Private
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new student
 * @route   POST /api/students
 * @access  Private
 */
const createStudent = async (req, res, next) => {
  try {
    const { name, rollNumber, email, marks, enrolledAt, isActive } = req.body;

    const student = await Student.create({
      name,
      rollNumber,
      email,
      marks,
      ...(enrolledAt ? { enrolledAt } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
    });

    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Replace all details of a student (PUT)
 * @route   PUT /api/students/:id
 * @access  Private
 */
const replaceStudent = async (req, res, next) => {
  try {
    const { name, rollNumber, email, marks, enrolledAt, isActive } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    student.name = name;
    student.rollNumber = rollNumber;
    student.email = email;
    student.marks = marks;
    student.enrolledAt = enrolledAt || student.enrolledAt;
    student.isActive = typeof isActive === 'boolean' ? isActive : true;

    const updated = await student.save();

    return res.status(200).json({
      success: true,
      message: 'Student replaced successfully',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Partially update selected student fields (PATCH)
 * @route   PATCH /api/students/:id
 * @access  Private
 */
const updateStudent = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'rollNumber', 'email', 'marks', 'enrolledAt', 'isActive'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update',
      });
    }

    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a student
 * @route   DELETE /api/students/:id
 * @access  Private
 */
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: { id: student._id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getStudents,
  getStudentStats,
  getStudentById,
  createStudent,
  replaceStudent,
  updateStudent,
  deleteStudent,
};
