const Contact = require('../models/Contact');

/**
 * @desc    Submit a contact inquiry from the landing page
 * @route   POST /api/contact
 * @access  Public
 */
const submitContact = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    const contact = await Contact.create({
      name,
      email,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been stored securely.',
      data: contact,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all contact messages (for authenticated admins)
 * @route   GET /api/contact
 * @access  Private
 */
const getContacts = async (_req, res, next) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 }).limit(50);
    return res.status(200).json({
      success: true,
      total: contacts.length,
      data: contacts,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  submitContact,
  getContacts,
};
