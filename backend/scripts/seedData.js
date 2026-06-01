const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const Education = require('../models/Education');

// Connect to database
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Supplier.deleteMany({}),
      Product.deleteMany({}),
      Education.deleteMany({})
    ]);

    console.log('🗑️ Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'AgriVerify Admin',
      email: 'admin@agriverify.ng',
      phone: '+2348012345678',
      password: adminPassword,
      role: 'admin',
      location: {
        coordinates: [3.3792, 6.5244], // Lagos coordinates
        state: 'Lagos',
        lga: 'Lagos Island',
        address: 'Victoria Island, Lagos'
      },
      languagePreference: 'en',
      isActive: true
    });

    console.log('👤 Created admin user');

    // Create sample farmers
    const farmers = await User.create([
      {
        name: 'Adebayo Ogundimu',
        email: 'adebayo@example.com',
        phone: '+2348023456789',
        password: await bcrypt.hash('farmer123', 12),
        role: 'farmer',
        location: {
          coordinates: [3.3792, 6.5244],
          state: 'Lagos',
          lga: 'Ikorodu',
          address: 'Ikorodu, Lagos'
        },
        languagePreference: 'yo',
        farmDetails: {
          farmSize: '2.5 hectares',
          primaryCrops: ['maize', 'cassava', 'yam'],
          farmingExperience: 8
        }
      },
      {
        name: 'Fatima Abdullahi',
        email: 'fatima@example.com',
        phone: '+2348034567890',
        password: await bcrypt.hash('farmer123', 12),
        role: 'farmer',
        location: {
          coordinates: [8.5200, 12.0022],
          state: 'Kano',
          lga: 'Kano Municipal',
          address: 'Kano City, Kano'
        },
        languagePreference: 'ha',
        farmDetails: {
          farmSize: '5 hectares',
          primaryCrops: ['rice', 'millet', 'sorghum'],
          farmingExperience: 12
        }
      }
    ]);

    console.log('👨‍🌾 Created sample farmers');

    // Create sample suppliers
    const supplierUsers = await User.create([
      {
        name: 'Green Valley Representative',
        email: 'contact@greenvalley.ng',
        phone: '+2348045678901',
        password: await bcrypt.hash('supplier123', 12),
        role: 'supplier',
        location: {
          coordinates: [3.3792, 6.5244],
          state: 'Lagos',
          lga: 'Lagos Mainland',
          address: 'Yaba, Lagos'
        },
        languagePreference: 'en'
      },
      {
        name: 'Northern Seeds Contact',
        email: 'info@northernseeds.ng',
        phone: '+2348056789012',
        password: await bcrypt.hash('supplier123', 12),
        role: 'supplier',
        location: {
          coordinates: [7.4398, 9.0765],
          state: 'Kaduna',
          lga: 'Kaduna North',
          address: 'Kaduna City, Kaduna'
        },
        languagePreference: 'ha'
      }
    ]);

    // Create supplier profiles
    const suppliers = await Supplier.create([
      {
        userId: supplierUsers[0]._id,
        companyName: 'Green Valley Agro Store',
        contactPerson: {
          name: 'John Adebayo',
          phone: '+2348045678901',
          email: 'contact@greenvalley.ng'
        },
        businessAddress: {
          street: '123 Agric Road',
          city: 'Lagos',
          state: 'Lagos',
          lga: 'Lagos Mainland',
          postalCode: '100001'
        },
        location: {
          type: 'Point',
          coordinates: [3.3792, 6.5244]
        },
        businessDetails: {
          registrationNumber: 'RC123456',
          taxId: 'TIN987654321',
          businessLicense: 'BL2024001',
          establishedYear: 2015,
          businessType: 'retailer'
        },
        categories: ['fertilizers', 'seeds', 'pesticides'],
        certifications: [
          {
            name: 'SON Quality Mark',
            issuingBody: 'Standards Organisation of Nigeria',
            issueDate: new Date('2024-01-01'),
            expiryDate: new Date('2025-01-01'),
            verified: true
          }
        ],
        verification: {
          status: 'verified',
          verifiedBy: admin._id,
          verificationDate: new Date()
        },
        rating: {
          average: 4.8,
          count: 124
        }
      },
      {
        userId: supplierUsers[1]._id,
        companyName: 'Northern Seeds Company',
        contactPerson: {
          name: 'Amina Hassan',
          phone: '+2348056789012',
          email: 'info@northernseeds.ng'
        },
        businessAddress: {
          street: '456 Seeds Avenue',
          city: 'Kaduna',
          state: 'Kaduna',
          lga: 'Kaduna North',
          postalCode: '800001'
        },
        location: {
          type: 'Point',
          coordinates: [7.4398, 9.0765]
        },
        businessDetails: {
          registrationNumber: 'RC789012',
          taxId: 'TIN123456789',
          businessLicense: 'BL2024002',
          establishedYear: 2012,
          businessType: 'manufacturer'
        },
        categories: ['seeds'],
        certifications: [
          {
            name: 'NACGRAB Certification',
            issuingBody: 'National Centre for Genetic Resources and Biotechnology',
            issueDate: new Date('2024-01-01'),
            expiryDate: new Date('2025-01-01'),
            verified: true
          }
        ],
        verification: {
          status: 'verified',
          verifiedBy: admin._id,
          verificationDate: new Date()
        },
        rating: {
          average: 4.6,
          count: 89
        }
      }
    ]);

    console.log('🏢 Created sample suppliers');

    // Create sample products
    const products = await Product.create([
      {
        name: 'Premium NPK Fertilizer 50kg',
        description: 'High-quality NPK fertilizer suitable for all crops. Balanced nutrition for optimal growth.',
        category: 'fertilizers',
        subcategory: 'compound-fertilizer',
        supplierId: suppliers[0]._id,
        manufacturer: {
          name: 'FarmChem Nigeria Ltd',
          country: 'Nigeria',
          website: 'www.farmchem.ng'
        },
        productCodes: {
          qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
          uniqueCode: 'AGR001234',
          batchNumber: 'FC2024001'
        },
        verification: {
          status: 'genuine',
          verifiedBy: admin._id,
          verificationDate: new Date()
        },
        pricing: {
          price: 8500,
          currency: 'NGN',
          unit: 'per 50kg bag'
        },
        inventory: {
          stockCount: 150,
          lowStockThreshold: 20,
          preOrderAvailable: true
        },
        specifications: {
          weight: '50kg',
          activeIngredients: ['Nitrogen 15%', 'Phosphorus 15%', 'Potassium 15%'],
          applicationRate: '200-300kg per hectare',
          storageInstructions: 'Store in cool, dry place away from direct sunlight',
          safetyInstructions: 'Wear gloves when handling. Wash hands after use.'
        },
        usage: {
          targetCrops: ['maize', 'rice', 'cassava', 'yam'],
          applicationMethod: 'broadcast or band application',
          seasonality: ['dry', 'wet'],
          soilType: ['loamy', 'clay', 'sandy']
        },
        dates: {
          manufacturingDate: new Date('2024-01-15'),
          expiryDate: new Date('2026-01-15'),
          registrationDate: new Date('2024-01-01')
        },
        regulatory: {
          nafdacNumber: 'NAFDAC-001234',
          sonCertification: 'SON-CERT-001',
          registrationStatus: 'registered'
        }
      },
      {
        name: 'Hybrid Maize Seeds - Oba Super',
        description: 'High-yielding hybrid maize variety suitable for Nigerian climate. Drought resistant.',
        category: 'seeds',
        subcategory: 'maize-seeds',
        supplierId: suppliers[1]._id,
        manufacturer: {
          name: 'Northern Seeds Company',
          country: 'Nigeria',
          website: 'www.northernseeds.ng'
        },
        productCodes: {
          qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
          uniqueCode: 'SED567890',
          batchNumber: 'NS2024078'
        },
        verification: {
          status: 'genuine',
          verifiedBy: admin._id,
          verificationDate: new Date()
        },
        pricing: {
          price: 2500,
          currency: 'NGN',
          unit: 'per 2kg pack'
        },
        inventory: {
          stockCount: 200,
          lowStockThreshold: 30,
          preOrderAvailable: true
        },
        specifications: {
          weight: '2kg',
          activeIngredients: ['Hybrid Maize Variety OBA-SUPER'],
          applicationRate: '20-25kg per hectare',
          storageInstructions: 'Store in cool, dry place. Protect from moisture.',
          safetyInstructions: 'Handle with clean hands. Avoid contamination.'
        },
        usage: {
          targetCrops: ['maize'],
          applicationMethod: 'direct planting',
          seasonality: ['dry', 'wet'],
          soilType: ['loamy', 'clay']
        },
        dates: {
          manufacturingDate: new Date('2024-02-01'),
          expiryDate: new Date('2025-02-01'),
          registrationDate: new Date('2024-01-15')
        },
        regulatory: {
          nafdacNumber: 'NAFDAC-567890',
          registrationStatus: 'registered'
        }
      }
    ]);

    // Update supplier products
    await Supplier.findByIdAndUpdate(suppliers[0]._id, {
      $push: { products: products[0]._id }
    });
    await Supplier.findByIdAndUpdate(suppliers[1]._id, {
      $push: { products: products[1]._id }
    });

    console.log('📦 Created sample products');

    // Create educational content
    const educationContent = await Education.create([
      {
        title: 'How to Identify Fake Fertilizers',
        description: 'Learn the key signs that indicate whether a fertilizer product is genuine or counterfeit.',
        content: 'This comprehensive guide covers visual inspection techniques, packaging verification, price red flags, and quality testing methods.',
        type: 'video',
        language: 'en',
        category: 'verification',
        difficulty: 'beginner',
        metadata: {
          author: admin._id,
          tags: ['fertilizer', 'verification', 'quality-control'],
          targetAudience: ['farmers'],
          learningObjectives: [
            'Identify genuine fertilizer packaging',
            'Recognize price red flags',
            'Understand quality indicators'
          ]
        },
        media: {
          duration: '5:30',
          format: 'video/mp4'
        },
        engagement: {
          views: 1250,
          likes: 89,
          rating: {
            average: 4.8,
            count: 45
          }
        },
        publication: {
          status: 'published',
          publishedDate: new Date(),
          reviewedBy: admin._id
        }
      },
      {
        title: 'Bawo ni a ṣe mọ aje ti ko dara',
        description: 'Kọ eko bii o ṣe le mọ aje ti ko dara ati ti o dara.',
        content: 'Itọsọna pipe fun wiwa awọn ami ti o ṣe pataki ti o nfihan boya ọja aje kan jẹ otitọ tabi iro.',
        type: 'audio',
        language: 'yo',
        category: 'verification',
        difficulty: 'beginner',
        metadata: {
          author: admin._id,
          tags: ['aje', 'idaniloju', 'didara'],
          targetAudience: ['farmers'],
          learningObjectives: [
            'Mọ iṣakojọpọ aje otitọ',
            'Mọ awọn ami idowo',
            'Loye awọn itọka didara'
          ]
        },
        media: {
          duration: '8:15',
          format: 'audio/mp3'
        },
        engagement: {
          views: 890,
          likes: 67,
          rating: {
            average: 4.6,
            count: 32
          }
        },
        publication: {
          status: 'published',
          publishedDate: new Date(),
          reviewedBy: admin._id
        }
      },
      {
        title: 'Yadda ake gane takin ƙarya',
        description: 'Koyi yadda ake gane alamun da ke nuna cewa takin gona na gaske ko ƙarya.',
        content: 'Wannan jagora ta ƙunshi hanyoyin dubawa, tabbatar da marufi, alamun farashin da ba daidai ba, da hanyoyin gwajin inganci.',
        type: 'infographic',
        language: 'ha',
        category: 'verification',
        difficulty: 'beginner',
        metadata: {
          author: admin._id,
          tags: ['taki', 'tabbatarwa', 'inganci'],
          targetAudience: ['farmers'],
          learningObjectives: [
            'Gane marufi na gaske',
            'Fahimci alamun farashin da ba daidai ba',
            'Fahimci alamun inganci'
          ]
        },
        engagement: {
          views: 654,
          likes: 43,
          rating: {
            average: 4.7,
            count: 28
          }
        },
        publication: {
          status: 'published',
          publishedDate: new Date(),
          reviewedBy: admin._id
        }
      }
    ]);

    console.log('📚 Created educational content');

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📋 Sample Accounts Created:');
    console.log('Admin: admin@agriverify.ng / admin123');
    console.log('Farmer 1: adebayo@example.com / farmer123');
    console.log('Farmer 2: fatima@example.com / farmer123');
    console.log('Supplier 1: contact@greenvalley.ng / supplier123');
    console.log('Supplier 2: info@northernseeds.ng / supplier123');
    console.log('\n🔍 Sample Product Codes:');
    console.log('AGR001234 - Premium NPK Fertilizer (Genuine)');
    console.log('SED567890 - Hybrid Maize Seeds (Genuine)');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeding
seedData();