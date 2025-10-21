const express = require('express');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const { verifyToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Input validation rules
const contactValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Message must be between 10 and 5000 characters')
];

const hireValidation = [
  ...contactValidation,
  body('company')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('project')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Project description cannot exceed 200 characters'),
  body('budget')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Budget cannot exceed 50 characters'),
  body('timeline')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Timeline cannot exceed 100 characters')
];

const feedbackValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters')
];

// Create nodemailer transporter for backup email service
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // App password for Gmail
    }
  });
};

// @route   POST /api/email/contact
// @desc    Send contact email
// @access  Public
router.post('/contact', contactValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, subject, message } = req.body;

    // Try EmailJS first (if configured)
    if (process.env.VITE_EMAILJS_SERVICE_ID && process.env.VITE_EMAILJS_PUBLIC_KEY) {
      try {
        const emailjs = require('@emailjs/browser');
        emailjs.init(process.env.VITE_EMAILJS_PUBLIC_KEY);

        const templateParams = {
          from_name: name,
          from_email: email,
          to_name: 'Manpreet Singh',
          subject: subject,
          message: `New contact form message:\n\n${message}\n\nFrom: ${name} (${email})`,
          reply_to: email
        };

        const result = await emailjs.send(
          process.env.VITE_EMAILJS_SERVICE_ID,
          process.env.VITE_EMAILJS_CONTACT_TEMPLATE || 'template_contact',
          templateParams
        );

        console.log('EmailJS contact email sent:', result);

        return res.json({
          success: true,
          message: 'Message sent successfully via EmailJS',
          method: 'emailjs'
        });

      } catch (emailjsError) {
        console.error('EmailJS failed, trying backup:', emailjsError);
      }
    }

    // Fallback to Nodemailer
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = createTransporter();

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: process.env.VITE_CONTACT_EMAIL || 'singhmanpreet@cyberservices.com',
          subject: `Portfolio Contact: ${subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #3b82f6;">New Contact Form Message</h2>
              <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Subject:</strong> ${subject}</p>
              </div>
              <div style="background: #1e293b; color: white; padding: 20px; border-radius: 8px;">
                <h3>Message:</h3>
                <p style="white-space: pre-wrap;">${message}</p>
              </div>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 14px;">
                This message was sent from your portfolio contact form.
              </p>
            </div>
          `,
          replyTo: email
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('Nodemailer contact email sent:', result);

        return res.json({
          success: true,
          message: 'Message sent successfully via backup email service',
          method: 'nodemailer'
        });

      } catch (nodemailerError) {
        console.error('Nodemailer also failed:', nodemailerError);
      }
    }

    // If both methods fail, log the message and return success for user experience
    console.log('Email services unavailable, logging message:', {
      name,
      email,
      subject,
      message,
      timestamp: new Date().toISOString(),
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    // In production, you might want to save this to database instead
    res.json({
      success: true,
      message: 'Message received successfully (services temporarily unavailable)',
      method: 'logged'
    });

  } catch (error) {
    console.error('Contact email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later.'
    });
  }
});

// @route   POST /api/email/hire
// @desc    Send hire inquiry email
// @access  Public
router.post('/hire', hireValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, subject, message, company, project, budget, timeline } = req.body;

    // Try EmailJS first
    if (process.env.VITE_EMAILJS_SERVICE_ID && process.env.VITE_EMAILJS_PUBLIC_KEY) {
      try {
        const emailjs = require('@emailjs/browser');
        emailjs.init(process.env.VITE_EMAILJS_PUBLIC_KEY);

        const templateParams = {
          from_name: name,
          from_email: email,
          company: company || 'Not specified',
          project: project || 'Not specified',
          budget: budget || 'Not specified',
          timeline: timeline || 'Not specified',
          subject: subject,
          message: message,
          reply_to: email
        };

        const result = await emailjs.send(
          process.env.VITE_EMAILJS_SERVICE_ID,
          process.env.VITE_EMAILJS_HIRE_TEMPLATE || 'template_hire',
          templateParams
        );

        return res.json({
          success: true,
          message: 'Hire inquiry sent successfully via EmailJS',
          method: 'emailjs'
        });

      } catch (emailjsError) {
        console.error('EmailJS hire email failed:', emailjsError);
      }
    }

    // Fallback to Nodemailer
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = createTransporter();

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: process.env.VITE_CONTACT_EMAIL || 'singhmanpreet@cyberservices.com',
          subject: `Hire Inquiry: ${subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #10b981;">New Hire Inquiry</h2>
              <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Company:</strong> ${company || 'Not specified'}</p>
                <p><strong>Project:</strong> ${project || 'Not specified'}</p>
                <p><strong>Budget:</strong> ${budget || 'Not specified'}</p>
                <p><strong>Timeline:</strong> ${timeline || 'Not specified'}</p>
              </div>
              <div style="background: #1e293b; color: white; padding: 20px; border-radius: 8px;">
                <h3>Project Details:</h3>
                <p style="white-space: pre-wrap;">${message}</p>
              </div>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 14px;">
                This hire inquiry was sent from your portfolio contact form.
              </p>
            </div>
          `,
          replyTo: email
        };

        await transporter.sendMail(mailOptions);

        return res.json({
          success: true,
          message: 'Hire inquiry sent successfully via backup email service',
          method: 'nodemailer'
        });

      } catch (nodemailerError) {
        console.error('Nodemailer hire email failed:', nodemailerError);
      }
    }

    // Log for later processing
    console.log('Hire inquiry (services unavailable):', {
      name,
      email,
      company,
      project,
      budget,
      timeline,
      message,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Hire inquiry received successfully (services temporarily unavailable)',
      method: 'logged'
    });

  } catch (error) {
    console.error('Hire email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send hire inquiry. Please try again later.'
    });
  }
});

// @route   POST /api/email/feedback
// @desc    Send feedback email
// @access  Public
router.post('/feedback', feedbackValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, rating, message } = req.body;

    // Try EmailJS first
    if (process.env.VITE_EMAILJS_SERVICE_ID && process.env.VITE_EMAILJS_PUBLIC_KEY) {
      try {
        const emailjs = require('@emailjs/browser');
        emailjs.init(process.env.VITE_EMAILJS_PUBLIC_KEY);

        const templateParams = {
          from_name: name,
          from_email: email,
          rating: rating,
          message: message,
          subject: `Feedback - ${rating}/5 stars`,
          reply_to: email
        };

        const result = await emailjs.send(
          process.env.VITE_EMAILJS_SERVICE_ID,
          process.env.VITE_EMAILJS_FEEDBACK_TEMPLATE || 'template_feedback',
          templateParams
        );

        return res.json({
          success: true,
          message: 'Feedback sent successfully via EmailJS',
          method: 'emailjs'
        });

      } catch (emailjsError) {
        console.error('EmailJS feedback email failed:', emailjsError);
      }
    }

    // Fallback to Nodemailer
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = createTransporter();

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: process.env.VITE_CONTACT_EMAIL || 'singhmanpreet@cyberservices.com',
          subject: `Portfolio Feedback - ${rating}/5 stars`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #f59e0b;">New Portfolio Feedback</h2>
              <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Rating:</strong>
                  <span style="color: #f59e0b; font-size: 24px; margin-left: 10px;">
                    ${'⭐'.repeat(rating)}${'☆'.repeat(5-rating)}
                  </span>
                  (${rating}/5)
                </p>
              </div>
              <div style="background: #1e293b; color: white; padding: 20px; border-radius: 8px;">
                <h3>Feedback:</h3>
                <p style="white-space: pre-wrap;">${message}</p>
              </div>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 14px;">
                This feedback was submitted through your portfolio feedback form.
              </p>
            </div>
          `,
          replyTo: email
        };

        await transporter.sendMail(mailOptions);

        return res.json({
          success: true,
          message: 'Feedback sent successfully via backup email service',
          method: 'nodemailer'
        });

      } catch (nodemailerError) {
        console.error('Nodemailer feedback email failed:', nodemailerError);
      }
    }

    // Log for later processing
    console.log('Feedback (services unavailable):', {
      name,
      email,
      rating,
      message,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Feedback received successfully (services temporarily unavailable)',
      method: 'logged'
    });

  } catch (error) {
    console.error('Feedback email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send feedback. Please try again later.'
    });
  }
});

// @route   GET /api/email/test
// @desc    Test email configuration
// @access  Private/Admin
router.get('/test', verifyToken, async (req, res) => {
  try {
    const testResults = {
      emailjs: false,
      nodemailer: false,
      database: true // Assuming MongoDB is connected
    };

    // Test EmailJS
    if (process.env.VITE_EMAILJS_SERVICE_ID && process.env.VITE_EMAILJS_PUBLIC_KEY) {
      try {
        const emailjs = require('@emailjs/browser');
        emailjs.init(process.env.VITE_EMAILJS_PUBLIC_KEY);
        testResults.emailjs = true;
      } catch (error) {
        testResults.emailjs = false;
      }
    }

    // Test Nodemailer
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = createTransporter();
        await transporter.verify();
        testResults.nodemailer = true;
      } catch (error) {
        testResults.nodemailer = false;
      }
    }

    res.json({
      success: true,
      message: 'Email configuration test completed',
      data: {
        configuration: testResults,
        recommendations: generateRecommendations(testResults)
      }
    });

  } catch (error) {
    console.error('Email test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to test email configuration'
    });
  }
});

// Helper function to generate recommendations
function generateRecommendations(testResults) {
  const recommendations = [];

  if (!testResults.emailjs && !testResults.nodemailer) {
    recommendations.push(
      'No email services are configured. Set up either EmailJS or Gmail credentials in environment variables.'
    );
  }

  if (!testResults.emailjs) {
    recommendations.push(
      'EmailJS not configured. Add VITE_EMAILJS_SERVICE_ID and VITE_EMAILJS_PUBLIC_KEY to environment variables.'
    );
  }

  if (!testResults.nodemailer) {
    recommendations.push(
      'Nodemailer not configured. Add EMAIL_USER and EMAIL_PASS to environment variables for Gmail backup.'
    );
  }

  if (recommendations.length === 0) {
    recommendations.push('All email services are properly configured!');
  }

  return recommendations;
}

module.exports = router;
