// const express = require('express');
// const Product = require('../models/Product');
// const Verification = require('../models/Verification');
// const Supplier = require('../models/Supplier');

// const router = express.Router();

// // USSD session storage (in production, use Redis)
// const sessions = new Map();

// // @route   POST /api/ussd
// // @desc    Handle USSD requests
// // @access  Public
// router.post('/', async (req, res) => {
//   try {
//     const { sessionId, serviceCode, phoneNumber, text } = req.body;

//     let response = '';
//     const userInput = text.split('*');
//     const level = userInput.length;

//     // Get or create session
//     let session = sessions.get(sessionId) || {
//       phoneNumber,
//       level: 0,
//       data: {}
//     };

//     try {
//       if (text === '') {
//         // Main menu
//         response = `CON Welcome to AgriVerify
// 1. Verify Product
// 2. Find Suppliers
// 3. Report Fake Product
// 4. Help & Info
// 0. Exit`;
//       } else if (level === 1) {
//         const choice = userInput[0];
        
//         switch (choice) {
//           case '1':
//             response = `CON Product Verification
// 1. Enter Product Code
// 2. Recent Verifications
// 0. Back to Main Menu`;
//             break;
            
//           case '2':
//             response = `CON Find Suppliers
// 1. Lagos Suppliers
// 2. Kano Suppliers  
// 3. Abuja Suppliers
// 4. Other States
// 0. Back to Main Menu`;
//             break;
            
//           case '3':
//             response = `CON Report Fake Product
// 1. Quick Report
// 2. Detailed Report
// 3. Check Report Status
// 0. Back to Main Menu`;
//             break;
            
//           case '4':
//             response = `CON Help & Information
// 1. How to Verify Products
// 2. Contact Support
// 3. About AgriVerify
// 0. Back to Main Menu`;
//             break;
            
//           case '0':
//             response = 'END Thank you for using AgriVerify. Stay safe!';
//             sessions.delete(sessionId);
//             break;
            
//           default:
//             response = 'END Invalid option. Please try again.';
//             sessions.delete(sessionId);
//         }
//       } else if (level === 2) {
//         const mainChoice = userInput[0];
//         const subChoice = userInput[1];
        
//         if (mainChoice === '1') { // Verification
//           if (subChoice === '1') {
//             response = 'CON Enter Product Code:';
//             session.data.action = 'verify';
//           } else if (subChoice === '2') {
//             // Show recent verifications for this phone number
//             const recentVerifications = await Verification.find({
//               'deviceInfo.platform': 'ussd'
//             })
//             .sort({ createdAt: -1 })
//             .limit(3)
//             .populate('productId', 'name');

//             if (recentVerifications.length > 0) {
//               response = 'CON Recent Verifications:\n';
//               recentVerifications.forEach((v, i) => {
//                 const productName = v.productId?.name || 'Unknown Product';
//                 const status = v.verifiedStatus === 'genuine' ? '✓' : '✗';
//                 response += `${i + 1}. ${status} ${productName.substring(0, 20)}\n`;
//               });
//               response += '0. Back';
//             } else {
//               response = 'END No recent verifications found.';
//               sessions.delete(sessionId);
//             }
//           } else if (subChoice === '0') {
//             response = `CON Welcome to AgriVerify
// 1. Verify Product
// 2. Find Suppliers
// 3. Report Fake Product
// 4. Help & Info
// 0. Exit`;
//           }
//         } else if (mainChoice === '2') { // Suppliers
//           const stateQueries = {
//             '1': 'Lagos',
//             '2': 'Kano',
//             '3': 'Abuja',
//             '4': 'other'
//           };
          
//           const selectedState = stateQueries[subChoice];
          
//           if (selectedState && selectedState !== 'other') {
//             const suppliers = await Supplier.find({
//               'businessAddress.state': selectedState,
//               'verification.status': 'verified',
//               isActive: true
//             }).limit(5);

//             if (suppliers.length > 0) {
//               response = `CON ${selectedState} Suppliers:\n`;
//               suppliers.forEach((s, i) => {
//                 response += `${i + 1}. ${s.companyName.substring(0, 25)}\n`;
//               });
//               response += '0. Back';
//             } else {
//               response = `END No verified suppliers found in ${selectedState}.`;
//               sessions.delete(sessionId);
//             }
//           } else if (selectedState === 'other') {
//             response = `CON Select State:
// 1. Rivers
// 2. Delta  
// 3. Kaduna
// 4. Oyo
// 5. More States
// 0. Back`;
//           }
//         }
//       } else if (level === 3) {
//         const mainChoice = userInput[0];
//         const subChoice = userInput[1];
//         const input = userInput[2];
        
//         if (mainChoice === '1' && subChoice === '1' && session.data.action === 'verify') {
//           // Verify the entered product code
//           const productCode = input.toUpperCase();
          
//           const product = await Product.findOne({
//             $or: [
//               { 'productCodes.uniqueCode': productCode },
//               { 'productCodes.batchNumber': productCode }
//             ],
//             isActive: true
//           }).populate('supplierId', 'companyName');

//           // Create verification record
//           const verification = new Verification({
//             codeEntered: productCode,
//             productId: product?._id,
//             verificationMethod: 'ussd',
//             verifiedStatus: product ? 
//               (product.verification.status === 'genuine' ? 'genuine' : 'fake') : 
//               'not_found',
//             deviceInfo: {
//               platform: 'ussd',
//               ipAddress: req.ip
//             },
//             isAnonymous: true
//           });
//           await verification.save();

//           if (product && product.verification.status === 'genuine') {
//             response = `END ✅ GENUINE PRODUCT
// ${product.name}
// Supplier: ${product.supplierId.companyName}
// Batch: ${product.productCodes.batchNumber}

// This product is verified as authentic.`;
//           } else if (product && product.verification.status === 'fake') {
//             response = `END ❌ FAKE PRODUCT DETECTED
// ${product.name}

// WARNING: Do not use this product!
// Report: SMS FAKE to 12345`;
//           } else {
//             response = `END ⚠️ PRODUCT NOT FOUND
// Code: ${productCode}

// This code is not in our database.
// It may be fake. Report suspicious products:
// SMS REPORT to 12345`;
//           }
          
//           sessions.delete(sessionId);
//         }
//       }

//       // Update session
//       session.level = level;
//       sessions.set(sessionId, session);

//     } catch (error) {
//       console.error('USSD Error:', error);
//       response = 'END Service temporarily unavailable. Please try again later.';
//       sessions.delete(sessionId);
//     }

//     res.set('Content-Type', 'text/plain');
//     res.send(response);
//   } catch (error) {
//     console.error('USSD Handler Error:', error);
//     res.set('Content-Type', 'text/plain');
//     res.send('END Service error. Please try again later.');
//   }
// });

// // @route   POST /api/ussd/sms
// // @desc    Handle SMS requests
// // @access  Public
// router.post('/sms', async (req, res) => {
//   try {
//     const { from, text, to } = req.body;
//     const message = text.trim().toUpperCase();

//     let response = '';

//     if (message.startsWith('VERIFY ')) {
//       // SMS verification: "VERIFY AGR001234"
//       const code = message.replace('VERIFY ', '');
      
//       const product = await Product.findOne({
//         $or: [
//           { 'productCodes.uniqueCode': code },
//           { 'productCodes.batchNumber': code }
//         ],
//         isActive: true
//       }).populate('supplierId', 'companyName');

//       // Create verification record
//       const verification = new Verification({
//         codeEntered: code,
//         productId: product?._id,
//         verificationMethod: 'sms',
//         verifiedStatus: product ? 
//           (product.verification.status === 'genuine' ? 'genuine' : 'fake') : 
//           'not_found',
//         deviceInfo: {
//           platform: 'sms',
//           ipAddress: req.ip
//         },
//         isAnonymous: true
//       });
//       await verification.save();

//       if (product && product.verification.status === 'genuine') {
//         response = `✅ GENUINE: ${product.name} by ${product.supplierId.companyName}. Product verified as authentic.`;
//       } else if (product && product.verification.status === 'fake') {
//         response = `❌ FAKE DETECTED: Do not use this product! Report to authorities immediately.`;
//       } else {
//         response = `⚠️ NOT FOUND: Code ${code} not in database. May be counterfeit. Report suspicious products.`;
//       }
//     } else if (message === 'HELP') {
//       response = `AgriVerify SMS Help:
// - VERIFY [CODE] - Check product
// - SUPPLIERS [STATE] - Find suppliers  
// - REPORT [DETAILS] - Report fake
// - HELP - This message`;
//     } else if (message.startsWith('SUPPLIERS ')) {
//       const state = message.replace('SUPPLIERS ', '');
      
//       const suppliers = await Supplier.find({
//         'businessAddress.state': { $regex: state, $options: 'i' },
//         'verification.status': 'verified',
//         isActive: true
//       }).limit(3);

//       if (suppliers.length > 0) {
//         response = `Verified suppliers in ${state}:\n`;
//         suppliers.forEach((s, i) => {
//           response += `${i + 1}. ${s.companyName} - ${s.contactPerson.phone}\n`;
//         });
//       } else {
//         response = `No verified suppliers found in ${state}. Contact support for assistance.`;
//       }
//     } else if (message.startsWith('REPORT ')) {
//       // Quick SMS report
//       const details = message.replace('REPORT ', '');
      
//       // Create a basic report (would need phone number to user mapping for full functionality)
//       response = `Report received: "${details}". Report ID: RF${Date.now().toString().slice(-6)}. Thank you for helping protect farmers.`;
//     } else {
//       response = `Welcome to AgriVerify! 
// Send:
// - VERIFY [CODE] to check products
// - SUPPLIERS [STATE] to find suppliers
// - HELP for more options`;
//     }

//     res.json({
//       success: true,
//       data: { response }
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'SMS processing failed',
//       error: error.message
//     });
//   }
// });

// module.exports = router;





const express = require('express');
const Product = require('../models/Product');
const Verification = require('../models/Verification');
const Supplier = require('../models/Supplier');

const router = express.Router();

// USSD session storage using express-session
const getUSSDSession = (req) => {
  if (!req.session.ussd) {
    req.session.ussd = {
      level: 0,
      data: {},
      history: []
    };
  }
  return req.session.ussd;
};

const setUSSDSession = (req, sessionData) => {
  req.session.ussd = sessionData;
};

const clearUSSDSession = (req) => {
  delete req.session.ussd;
};

// @route   POST /api/ussd
// @desc    Handle USSD requests
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { sessionId, serviceCode, phoneNumber, text } = req.body;

    let response = '';
    const userInput = text.split('*');
    const level = userInput.length;

    // Get or create USSD session
    let session = getUSSDSession(req);
    session.phoneNumber = phoneNumber;

    try {
      if (text === '') {
        // Main menu
        response = `CON Welcome to AgriVerify
1. Verify Product
2. Find Suppliers
3. Report Fake Product
4. Help & Info
0. Exit`;
      } else if (level === 1) {
        const choice = userInput[0];
        
        switch (choice) {
          case '1':
            response = `CON Product Verification
1. Enter Product Code
2. Recent Verifications
0. Back to Main Menu`;
            break;
            
          case '2':
            response = `CON Find Suppliers
1. Lagos Suppliers
2. Kano Suppliers  
3. Abuja Suppliers
4. Other States
0. Back to Main Menu`;
            break;
            
          case '3':
            response = `CON Report Fake Product
1. Quick Report
2. Detailed Report
3. Check Report Status
0. Back to Main Menu`;
            break;
            
          case '4':
            response = `CON Help & Information
1. How to Verify Products
2. Contact Support
3. About AgriVerify
0. Back to Main Menu`;
            break;
            
          case '0':
            response = 'END Thank you for using AgriVerify. Stay safe!';
            clearUSSDSession(req);
            break;
            
          default:
            response = 'END Invalid option. Please try again.';
            clearUSSDSession(req);
        }
      } else if (level === 2) {
        const mainChoice = userInput[0];
        const subChoice = userInput[1];
        
        if (mainChoice === '1') { // Verification
          if (subChoice === '1') {
            response = 'CON Enter Product Code:';
            session.data.action = 'verify';
          } else if (subChoice === '2') {
            // Show recent verifications for this phone number
            const recentVerifications = await Verification.find({
              'deviceInfo.platform': 'ussd'
            })
            .sort({ createdAt: -1 })
            .limit(3)
            .populate('productId', 'name');

            if (recentVerifications.length > 0) {
              response = 'CON Recent Verifications:\n';
              recentVerifications.forEach((v, i) => {
                const productName = v.productId?.name || 'Unknown Product';
                const status = v.verifiedStatus === 'genuine' ? '✓' : '✗';
                response += `${i + 1}. ${status} ${productName.substring(0, 20)}\n`;
              });
              response += '0. Back';
            } else {
              response = 'END No recent verifications found.';
              clearUSSDSession(req);
            }
          } else if (subChoice === '0') {
            response = `CON Welcome to AgriVerify
1. Verify Product
2. Find Suppliers
3. Report Fake Product
4. Help & Info
0. Exit`;
          }
        } else if (mainChoice === '2') { // Suppliers
          const stateQueries = {
            '1': 'Lagos',
            '2': 'Kano',
            '3': 'Abuja',
            '4': 'other'
          };
          
          const selectedState = stateQueries[subChoice];
          
          if (selectedState && selectedState !== 'other') {
            const suppliers = await Supplier.find({
              'businessAddress.state': selectedState,
              'verification.status': 'verified',
              isActive: true
            }).limit(5);

            if (suppliers.length > 0) {
              response = `CON ${selectedState} Suppliers:\n`;
              suppliers.forEach((s, i) => {
                response += `${i + 1}. ${s.companyName.substring(0, 25)}\n`;
              });
              response += '0. Back';
            } else {
              response = `END No verified suppliers found in ${selectedState}.`;
              clearUSSDSession(req);
            }
          } else if (selectedState === 'other') {
            response = `CON Select State:
1. Rivers
2. Delta  
3. Kaduna
4. Oyo
5. More States
0. Back`;
          }
        }
      } else if (level === 3) {
        const mainChoice = userInput[0];
        const subChoice = userInput[1];
        const input = userInput[2];
        
        if (mainChoice === '1' && subChoice === '1' && session.data.action === 'verify') {
          // Verify the entered product code
          const productCode = input.toUpperCase();
          
          const product = await Product.findOne({
            $or: [
              { 'productCodes.uniqueCode': productCode },
              { 'productCodes.batchNumber': productCode }
            ],
            isActive: true
          }).populate('supplierId', 'companyName');

          // Create verification record
          const verification = new Verification({
            codeEntered: productCode,
            productId: product?._id,
            verificationMethod: 'ussd',
            verifiedStatus: product ? 
              (product.verification.status === 'genuine' ? 'genuine' : 'fake') : 
              'not_found',
            deviceInfo: {
              platform: 'ussd',
              ipAddress: req.ip
            },
            isAnonymous: true
          });
          await verification.save();

          if (product && product.verification.status === 'genuine') {
            response = `END ✅ GENUINE PRODUCT
${product.name}
Supplier: ${product.supplierId.companyName}
Batch: ${product.productCodes.batchNumber}

This product is verified as authentic.`;
          } else if (product && product.verification.status === 'fake') {
            response = `END ❌ FAKE PRODUCT DETECTED
${product.name}

WARNING: Do not use this product!
Report: SMS FAKE to 12345`;
          } else {
            response = `END ⚠️ PRODUCT NOT FOUND
Code: ${productCode}

This code is not in our database.
It may be fake. Report suspicious products:
SMS REPORT to 12345`;
          }
          
          clearUSSDSession(req);
        }
      }

      // Update session
      session.level = level;
      setUSSDSession(req, session);

    } catch (error) {
      console.error('USSD Error:', error);
      response = 'END Service temporarily unavailable. Please try again later.';
      clearUSSDSession(req);
    }

    res.set('Content-Type', 'text/plain');
    res.send(response);
  } catch (error) {
    console.error('USSD Handler Error:', error);
    res.set('Content-Type', 'text/plain');
    res.send('END Service error. Please try again later.');
  }
});

// @route   POST /api/ussd/sms
// @desc    Handle SMS requests
// @access  Public
router.post('/sms', async (req, res) => {
  try {
    const { from, text, to } = req.body;
    const message = text.trim().toUpperCase();

    let response = '';

    if (message.startsWith('VERIFY ')) {
      // SMS verification: "VERIFY AGR001234"
      const code = message.replace('VERIFY ', '');
      
      const product = await Product.findOne({
        $or: [
          { 'productCodes.uniqueCode': code },
          { 'productCodes.batchNumber': code }
        ],
        isActive: true
      }).populate('supplierId', 'companyName');

      // Create verification record
      const verification = new Verification({
        codeEntered: code,
        productId: product?._id,
        verificationMethod: 'sms',
        verifiedStatus: product ? 
          (product.verification.status === 'genuine' ? 'genuine' : 'fake') : 
          'not_found',
        deviceInfo: {
          platform: 'sms',
          ipAddress: req.ip
        },
        isAnonymous: true
      });
      await verification.save();

      if (product && product.verification.status === 'genuine') {
        response = `✅ GENUINE: ${product.name} by ${product.supplierId.companyName}. Product verified as authentic.`;
      } else if (product && product.verification.status === 'fake') {
        response = `❌ FAKE DETECTED: Do not use this product! Report to authorities immediately.`;
      } else {
        response = `⚠️ NOT FOUND: Code ${code} not in database. May be counterfeit. Report suspicious products.`;
      }
    } else if (message === 'HELP') {
      response = `AgriVerify SMS Help:
- VERIFY [CODE] - Check product
- SUPPLIERS [STATE] - Find suppliers  
- REPORT [DETAILS] - Report fake
- HELP - This message`;
    } else if (message.startsWith('SUPPLIERS ')) {
      const state = message.replace('SUPPLIERS ', '');
      
      const suppliers = await Supplier.find({
        'businessAddress.state': { $regex: state, $options: 'i' },
        'verification.status': 'verified',
        isActive: true
      }).limit(3);

      if (suppliers.length > 0) {
        response = `Verified suppliers in ${state}:\n`;
        suppliers.forEach((s, i) => {
          response += `${i + 1}. ${s.companyName} - ${s.contactPerson.phone}\n`;
        });
      } else {
        response = `No verified suppliers found in ${state}. Contact support for assistance.`;
      }
    } else if (message.startsWith('REPORT ')) {
      // Quick SMS report
      const details = message.replace('REPORT ', '');
      
      // Create a basic report (would need phone number to user mapping for full functionality)
      response = `Report received: "${details}". Report ID: RF${Date.now().toString().slice(-6)}. Thank you for helping protect farmers.`;
    } else {
      response = `Welcome to AgriVerify! 
Send:
- VERIFY [CODE] to check products
- SUPPLIERS [STATE] to find suppliers
- HELP for more options`;
    }

    res.json({
      success: true,
      data: { response }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'SMS processing failed',
      error: error.message
    });
  }
});

module.exports = router;