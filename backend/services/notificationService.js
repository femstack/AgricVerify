const { sendEmail } = require('../utils/helpers');
const { sendSMS } = require('./smsService');

// Notification types
const NOTIFICATION_TYPES = {
  VERIFICATION_RESULT: 'verification_result',
  REPORT_SUBMITTED: 'report_submitted',
  REPORT_UPDATE: 'report_update',
  SUPPLIER_APPROVED: 'supplier_approved',
  SUPPLIER_REJECTED: 'supplier_rejected',
  PRODUCT_APPROVED: 'product_approved',
  SECURITY_ALERT: 'security_alert',
  EDUCATION_PUBLISHED: 'education_published'
};

// Email templates
const emailTemplates = {
  verification_result: (data) => ({
    subject: `AgriVerify: Product Verification Result`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${data.genuine ? '#10B981' : '#EF4444'};">
          ${data.genuine ? '✅ Product Verified as Genuine' : '❌ Product Verification Failed'}
        </h2>
        <p>Product Code: <strong>${data.productCode}</strong></p>
        ${data.genuine ? `
          <p>Product Name: <strong>${data.productName}</strong></p>
          <p>Manufacturer: <strong>${data.manufacturer}</strong></p>
          <p>Supplier: <strong>${data.supplier}</strong></p>
          <p style="color: #10B981;">This product is verified as authentic and safe to use.</p>
        ` : `
          <p style="color: #EF4444;">This product could not be verified. Please exercise caution.</p>
          <p>If you suspect this is a counterfeit product, please report it immediately.</p>
        `}
        <hr>
        <p style="font-size: 12px; color: #666;">
          This is an automated message from AgriVerify. 
          Visit <a href="${process.env.FRONTEND_URL}">agriverify.ng</a> for more information.
        </p>
      </div>
    `,
    text: data.genuine ? 
      `Product ${data.productCode} verified as genuine. Safe to use.` :
      `Product ${data.productCode} could not be verified. Exercise caution.`
  }),

  report_submitted: (data) => ({
    subject: 'AgriVerify: Report Submitted Successfully',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #F97316;">📋 Report Submitted</h2>
        <p>Thank you for reporting a suspicious product. Your report helps protect the farming community.</p>
        <p>Report ID: <strong>${data.reportId}</strong></p>
        <p>Product: <strong>${data.productName}</strong></p>
        <p>Status: <strong>Under Review</strong></p>
        <p>We will investigate your report and update you on the progress.</p>
        <hr>
        <p style="font-size: 12px; color: #666;">
          Track your report at <a href="${process.env.FRONTEND_URL}/account">your account page</a>.
        </p>
      </div>
    `,
    text: `Report ${data.reportId} submitted successfully. We will investigate and update you.`
  }),

  supplier_approved: (data) => ({
    subject: 'AgriVerify: Supplier Application Approved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10B981;">🎉 Congratulations!</h2>
        <p>Your supplier application for <strong>${data.companyName}</strong> has been approved.</p>
        <p>You can now:</p>
        <ul>
          <li>List your products on AgriVerify</li>
          <li>Receive verification requests</li>
          <li>Connect with farmers in your area</li>
        </ul>
        <p>
          <a href="${process.env.FRONTEND_URL}/account" 
             style="background: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Access Your Dashboard
          </a>
        </p>
      </div>
    `,
    text: `${data.companyName} approved on AgriVerify. You can now list products and connect with farmers.`
  })
};

// SMS templates
const smsTemplates = {
  verification_result: (data) => 
    data.genuine ? 
      `✅ ${data.productCode} GENUINE. Safe to use. Supplier: ${data.supplier}` :
      `❌ ${data.productCode} NOT VERIFIED. Exercise caution. May be fake.`,

  report_submitted: (data) => 
    `✅ Report ${data.reportId} submitted. Thank you for protecting farmers. We'll investigate.`,

  supplier_approved: (data) => 
    `🎉 ${data.companyName} approved on AgriVerify! You can now list products.`
};

// Send notification
const sendNotification = async (type, recipient, data, channels = ['email']) => {
  const results = {};

  try {
    // Send email notification
    if (channels.includes('email') && recipient.email) {
      const template = emailTemplates[type];
      if (template) {
        const { subject, html, text } = template(data);
        const emailResult = await sendEmail(recipient.email, subject, html, text);
        results.email = emailResult;
      }
    }

    // Send SMS notification
    if (channels.includes('sms') && recipient.phone) {
      const template = smsTemplates[type];
      if (template) {
        const message = template(data);
        const smsResult = await sendSMS(recipient.phone, message);
        results.sms = smsResult;
      }
    }

    return {
      success: true,
      results
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      results
    };
  }
};

// Send bulk notifications
const sendBulkNotification = async (type, recipients, data, channels = ['email']) => {
  const results = [];

  for (const recipient of recipients) {
    const result = await sendNotification(type, recipient, data, channels);
    results.push({
      recipient: recipient.email || recipient.phone,
      ...result
    });
  }

  return results;
};

module.exports = {
  NOTIFICATION_TYPES,
  sendNotification,
  sendBulkNotification
};