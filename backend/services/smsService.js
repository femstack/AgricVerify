const AfricasTalking = require('africastalking');

// Initialize Africa's Talking
const africasTalking = AfricasTalking({
  apiKey: process.env.AFRICAS_TALKING_API_KEY,
  username: process.env.AFRICAS_TALKING_USERNAME
});

const sms = africasTalking.SMS;

// Send SMS notification
const sendSMS = async (to, message) => {
  try {
    if (process.env.NODE_ENV === 'development') {
      console.log(`📱 SMS to ${to}: ${message}`);
      return { success: true, messageId: 'dev-' + Date.now() };
    }

    const result = await sms.send({
      to: [to],
      message,
      from: 'AgriVerify'
    });

    return {
      success: true,
      messageId: result.SMSMessageData.Recipients[0].messageId,
      status: result.SMSMessageData.Recipients[0].status
    };
  } catch (error) {
    console.error('SMS sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send verification result via SMS
const sendVerificationSMS = async (phoneNumber, productCode, result) => {
  let message = '';
  
  if (result.genuine) {
    message = `✅ GENUINE: ${result.productName} verified as authentic. Supplier: ${result.supplierName}. Safe to use.`;
  } else {
    message = `❌ WARNING: Product code ${productCode} not verified. May be fake. Do not use. Report: Reply REPORT`;
  }
  
  return await sendSMS(phoneNumber, message);
};

// Send report confirmation SMS
const sendReportConfirmationSMS = async (phoneNumber, reportId) => {
  const message = `✅ Report ${reportId} received. Thank you for helping protect farmers. We'll investigate and update you.`;
  return await sendSMS(phoneNumber, message);
};

// Send supplier approval SMS
const sendSupplierApprovalSMS = async (phoneNumber, companyName, status) => {
  let message = '';
  
  if (status === 'verified') {
    message = `✅ ${companyName} has been verified and approved on AgriVerify. You can now list products.`;
  } else {
    message = `❌ ${companyName} verification was not approved. Please contact support for details.`;
  }
  
  return await sendSMS(phoneNumber, message);
};

// Bulk SMS for alerts
const sendBulkAlert = async (phoneNumbers, message) => {
  try {
    if (process.env.NODE_ENV === 'development') {
      console.log(`📱 Bulk SMS to ${phoneNumbers.length} recipients: ${message}`);
      return { success: true, sent: phoneNumbers.length };
    }

    const result = await sms.send({
      to: phoneNumbers,
      message,
      from: 'AgriVerify'
    });

    const successful = result.SMSMessageData.Recipients.filter(r => r.status === 'Success').length;
    
    return {
      success: true,
      sent: successful,
      total: phoneNumbers.length,
      details: result.SMSMessageData.Recipients
    };
  } catch (error) {
    console.error('Bulk SMS failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendSMS,
  sendVerificationSMS,
  sendReportConfirmationSMS,
  sendSupplierApprovalSMS,
  sendBulkAlert
};