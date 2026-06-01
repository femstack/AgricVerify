const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Generate unique product code
const generateProductCode = (category) => {
  const categoryPrefixes = {
    seeds: 'SED',
    fertilizers: 'FER',
    pesticides: 'PES',
    tools: 'TOL',
    equipment: 'EQP',
    'animal-feed': 'AFD',
    irrigation: 'IRR'
  };
  
  const prefix = categoryPrefixes[category] || 'AGR';
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  
  return `${prefix}${timestamp}${random}`;
};

// Generate report ID
const generateReportId = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `RF${timestamp}${random}`;
};

// Email transporter setup
const createEmailTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email notification
const sendEmail = async (to, subject, html, text) => {
  try {
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: `"AgriVerify" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Calculate distance between two coordinates
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Validate Nigerian phone number
const validateNigerianPhone = (phone) => {
  const nigerianPhoneRegex = /^(\+234|234|0)?[789][01]\d{8}$/;
  return nigerianPhoneRegex.test(phone.replace(/\s+/g, ''));
};

// Format Nigerian phone number
const formatNigerianPhone = (phone) => {
  const cleaned = phone.replace(/\s+/g, '').replace(/^\+?234/, '').replace(/^0/, '');
  return `+234${cleaned}`;
};

// Generate secure random string
const generateSecureRandom = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Sanitize user input
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
};

// Pagination helper
const getPaginationData = (page, limit, total) => {
  const currentPage = parseInt(page) || 1;
  const itemsPerPage = parseInt(limit) || 20;
  const totalPages = Math.ceil(total / itemsPerPage);
  const skip = (currentPage - 1) * itemsPerPage;
  
  return {
    current: currentPage,
    pages: totalPages,
    total,
    limit: itemsPerPage,
    skip,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1
  };
};

// Nigerian states and LGAs
const nigerianStates = {
  'Abia': ['Aba North', 'Aba South', 'Arochukwu', 'Bende', 'Ikwuano'],
  'Adamawa': ['Demsa', 'Fufure', 'Ganye', 'Gayuk', 'Gombi'],
  'Akwa Ibom': ['Abak', 'Eastern Obolo', 'Eket', 'Esit Eket', 'Essien Udim'],
  'Anambra': ['Aguata', 'Anambra East', 'Anambra West', 'Anaocha', 'Awka North'],
  'Bauchi': ['Alkaleri', 'Bauchi', 'Bogoro', 'Damban', 'Darazo'],
  'Bayelsa': ['Brass', 'Ekeremor', 'Kolokuma/Opokuma', 'Nembe', 'Ogbia'],
  'Benue': ['Ado', 'Agatu', 'Apa', 'Buruku', 'Gboko'],
  'Borno': ['Abadam', 'Askira/Uba', 'Bama', 'Bayo', 'Biu'],
  'Cross River': ['Abi', 'Akamkpa', 'Akpabuyo', 'Bakassi', 'Bekwarra'],
  'Delta': ['Aniocha North', 'Aniocha South', 'Bomadi', 'Burutu', 'Ethiope East'],
  'Ebonyi': ['Abakaliki', 'Afikpo North', 'Afikpo South', 'Ebonyi', 'Ezza North'],
  'Edo': ['Akoko-Edo', 'Egor', 'Esan Central', 'Esan North-East', 'Esan South-East'],
  'Ekiti': ['Ado Ekiti', 'Efon', 'Ekiti East', 'Ekiti South-West', 'Ekiti West'],
  'Enugu': ['Aninri', 'Awgu', 'Enugu East', 'Enugu North', 'Enugu South'],
  'FCT': ['Abaji', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali', 'Municipal'],
  'Gombe': ['Akko', 'Balanga', 'Billiri', 'Dukku', 'Funakaye'],
  'Imo': ['Aboh Mbaise', 'Ahiazu Mbaise', 'Ehime Mbano', 'Ezinihitte', 'Ideato North'],
  'Jigawa': ['Auyo', 'Babura', 'Biriniwa', 'Birnin Kudu', 'Buji'],
  'Kaduna': ['Birnin Gwari', 'Chikun', 'Giwa', 'Igabi', 'Ikara'],
  'Kano': ['Ajingi', 'Albasu', 'Bagwai', 'Bebeji', 'Bichi'],
  'Katsina': ['Bakori', 'Batagarawa', 'Batsari', 'Baure', 'Bindawa'],
  'Kebbi': ['Aleiro', 'Arewa Dandi', 'Argungu', 'Augie', 'Bagudo'],
  'Kogi': ['Adavi', 'Ajaokuta', 'Ankpa', 'Bassa', 'Dekina'],
  'Kwara': ['Asa', 'Baruten', 'Edu', 'Ekiti', 'Ifelodun'],
  'Lagos': ['Agege', 'Ajeromi-Ifelodun', 'Alimosho', 'Amuwo-Odofin', 'Apapa'],
  'Nasarawa': ['Akwanga', 'Awe', 'Doma', 'Karu', 'Keana'],
  'Niger': ['Agaie', 'Agwara', 'Bida', 'Borgu', 'Bosso'],
  'Ogun': ['Abeokuta North', 'Abeokuta South', 'Ado-Odo/Ota', 'Egbado North', 'Egbado South'],
  'Ondo': ['Akoko North-East', 'Akoko North-West', 'Akoko South-West', 'Akoko South-East', 'Akure North'],
  'Osun': ['Atakunmosa East', 'Atakunmosa West', 'Aiyedaade', 'Aiyedire', 'Boluwaduro'],
  'Oyo': ['Afijio', 'Akinyele', 'Atiba', 'Atisbo', 'Egbeda'],
  'Plateau': ['Barkin Ladi', 'Bassa', 'Bokkos', 'Jos East', 'Jos North'],
  'Rivers': ['Abua/Odual', 'Ahoada East', 'Ahoada West', 'Akuku-Toru', 'Andoni'],
  'Sokoto': ['Binji', 'Bodinga', 'Dange Shuni', 'Gada', 'Goronyo'],
  'Taraba': ['Ardo Kola', 'Bali', 'Donga', 'Gashaka', 'Gassol'],
  'Yobe': ['Bade', 'Bursari', 'Damaturu', 'Fika', 'Fune'],
  'Zamfara': ['Anka', 'Bakura', 'Birnin Magaji/Kiyaw', 'Bukkuyum', 'Bungudu']
};

// Validate location data
const validateLocation = (state, lga) => {
  if (!nigerianStates[state]) {
    return { valid: false, message: 'Invalid state' };
  }
  
  if (lga && !nigerianStates[state].includes(lga)) {
    return { valid: false, message: 'Invalid LGA for the specified state' };
  }
  
  return { valid: true };
};

// Format currency (Nigerian Naira)
const formatCurrency = (amount, currency = 'NGN') => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0
  }).format(amount);
};

// Generate QR code data
const generateQRData = (product) => {
  return {
    code: product.productCodes.uniqueCode,
    name: product.name,
    manufacturer: product.manufacturer.name,
    batch: product.productCodes.batchNumber,
    verify_url: `${process.env.FRONTEND_URL}/verify?code=${product.productCodes.uniqueCode}`
  };
};

module.exports = {
  generateProductCode,
  generateReportId,
  sendEmail,
  calculateDistance,
  validateNigerianPhone,
  formatNigerianPhone,
  generateSecureRandom,
  sanitizeInput,
  getPaginationData,
  nigerianStates,
  validateLocation,
  formatCurrency,
  generateQRData
};