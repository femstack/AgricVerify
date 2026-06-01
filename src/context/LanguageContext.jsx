import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

const translations = {
  en: {
    home: 'Home',
    verify: 'Verify Input',
    suppliers: 'Suppliers',
    report: 'Report Fake',
    learn: 'Learn',
    account: 'Account',
    admin: 'Admin',
    language: 'Language',
    welcome: 'Welcome to AgriVerify',
    welcomeDesc: 'Protect your farm with verified agricultural inputs',
    verifyProducts: 'Verify Products',
    findSuppliers: 'Find Suppliers',
    reportCounterfeit: 'Report Counterfeit',
    educationHub: 'Education Hub',
    scanQRCode: 'Scan QR Code',
    enterProductCode: 'Enter Product Code',
    productGenuine: 'Product is Genuine',
    productFake: 'Product is Fake',
    supplierVerified: 'Verified Supplier',
    nearbySuppliers: 'Nearby Suppliers',
    reportIncident: 'Report Incident',
    uploadEvidence: 'Upload Evidence',
    educational: 'Educational Content',
    tutorials: 'Video Tutorials',
    audioGuides: 'Audio Guides',
    infographics: 'Infographics',
    profile: 'Profile',
    settings: 'Settings',
    dashboard: 'Dashboard',
    analytics: 'Analytics',
    manageSuppliers: 'Manage Suppliers',
    manageReports: 'Manage Reports'
  },
  yo: {
    home: 'Ile',
    verify: 'Yẹ wo',
    suppliers: 'Awọn olupese',
    report: 'Jabo iro',
    learn: 'Kọ ẹkọ',
    account: 'Akọọlẹ',
    admin: 'Alakoso',
    language: 'Ede',
    welcome: 'Kaabo si AgriVerify',
    welcomeDesc: 'Daabobo oko rẹ pẹlu awọn ohun elo ogbin ti a ti yẹ wo',
    verifyProducts: 'Yẹ Awọn ọja wo',
    findSuppliers: 'Wa Awọn olupese',
    reportCounterfeit: 'Jabo iro',
    educationHub: 'Ile-ẹkọ',
    scanQRCode: 'Scan koodu QR',
    enterProductCode: 'Tẹ koodu ọja',
    productGenuine: 'Ọja naa jẹ otitọ',
    productFake: 'Ọja naa jẹ iro',
    supplierVerified: 'Olupese ti a ti yẹ wo',
    nearbySuppliers: 'Awọn olupese nitosi',
    reportIncident: 'Jabo iṣẹlẹ',
    uploadEvidence: 'Gbekalẹ ẹri',
    educational: 'Akoonu ẹkọ',
    tutorials: 'Awọn itọnisọna fidio',
    audioGuides: 'Awọn itọsọna ohun',
    infographics: 'Awọn aworan alaye',
    profile: 'Profaili',
    settings: 'Awọn eto',
    dashboard: 'Dasibodu',
    analytics: 'Itupalẹ',
    manageSuppliers: 'Ṣakoso awọn olupese',
    manageReports: 'Ṣakoso awọn ijabọ'
  },
  ha: {
    home: 'Gida',
    verify: 'Tabbatar',
    suppliers: 'Masu samarwa',
    report: 'Bayar karya',
    learn: 'Koyo',
    account: 'Asusu',
    admin: 'Mai gudanarwa',
    language: 'Harshe',
    welcome: 'Maraba da zuwa AgriVerify',
    welcomeDesc: 'Kare gonakin ku da kayan aikin noma da aka tabbatar',
    verifyProducts: 'Tabbatar da kayayyaki',
    findSuppliers: 'Nemo masu samarwa',
    reportCounterfeit: 'Bayar karya',
    educationHub: 'Cibiyar ilimi',
    scanQRCode: 'Duba lambar QR',
    enterProductCode: 'Shigar da lambar kaya',
    productGenuine: 'Kayan gaskiya ne',
    productFake: 'Kayan karya ne',
    supplierVerified: 'An tabbatar da mai samarwa',
    nearbySuppliers: 'Masu samarwa kusa',
    reportIncident: 'Bayar da abin da ya faru',
    uploadEvidence: 'Loda shaida',
    educational: 'Abun koyo',
    tutorials: 'Koyarwar bidiyo',
    audioGuides: 'Jagororin sauti',
    infographics: 'Hotunan bayani',
    profile: 'Bayani',
    settings: 'Saitunan',
    dashboard: 'Dashboard',
    analytics: 'Bincike',
    manageSuppliers: 'Gudanar da masu samarwa',
    manageReports: 'Gudanar da rahotanni'
  },
  ig: {
    home: 'Ulo',
    verify: 'Kwenye',
    suppliers: 'Ndi na-enye',
    report: 'Kọọ ụgha',
    learn: 'Mụta',
    account: 'Akaụntụ',
    admin: 'Onye nchịkwa',
    language: 'Asụsụ',
    welcome: 'Nnọọ na AgriVerify',
    welcomeDesc: 'Chebe ugbo gị site na ngwọta ọrụ ugbo a kwenyere',
    verifyProducts: 'Kwenye ngwaahịa',
    findSuppliers: 'Chọta ndị na-enye',
    reportCounterfeit: 'Kọọ ụgha',
    educationHub: 'Ebe mmụta',
    scanQRCode: 'Scan koodu QR',
    enterProductCode: 'Tinye koodu ngwaahịa',
    productGenuine: 'Ngwaahịa ahụ bu ezigbo',
    productFake: 'Ngwaahịa ahụ bu ụgha',
    supplierVerified: 'Onye na-enye a kwenyere',
    nearbySuppliers: 'Ndị na-enye dị nso',
    reportIncident: 'Kọọ ihe mere',
    uploadEvidence: 'Tinye ihe akaebe',
    educational: 'Ọdịnaya mmụta',
    tutorials: 'Nkuzi vidiyo',
    audioGuides: 'Ndu ụda',
    infographics: 'Eserese nkọwa',
    profile: 'Profaịlụ',
    settings: 'Nhazi',
    dashboard: 'Dashboard',
    analytics: 'Nyocha',
    manageSuppliers: 'Jikwaa ndị na-enye',
    manageReports: 'Jikwaa akụkọ'
  },
  pi: {
    home: 'House',
    verify: 'Check am',
    suppliers: 'People wey dey sell',
    report: 'Talk fake',
    learn: 'Learn',
    account: 'Your thing',
    admin: 'Boss',
    language: 'Language',
    welcome: 'Welcome to AgriVerify',
    welcomeDesc: 'Protect your farm with real farm things',
    verifyProducts: 'Check products',
    findSuppliers: 'Find sellers',
    reportCounterfeit: 'Talk fake thing',
    educationHub: 'Learn place',
    scanQRCode: 'Scan QR code',
    enterProductCode: 'Enter product code',
    productGenuine: 'Product na real',
    productFake: 'Product na fake',
    supplierVerified: 'Seller na real',
    nearbySuppliers: 'Sellers wey dey near',
    reportIncident: 'Talk wetin happen',
    uploadEvidence: 'Upload proof',
    educational: 'Learning things',
    tutorials: 'Video teaching',
    audioGuides: 'Audio guide',
    infographics: 'Picture info',
    profile: 'Profile',
    settings: 'Settings',
    dashboard: 'Dashboard',
    analytics: 'Analytics',
    manageSuppliers: 'Manage sellers',
    manageReports: 'Manage reports'
  }
};

export function LanguageProvider({ children }) {
  const [currentLanguage, setCurrentLanguage] = useState('en');

  const t = (key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{
      currentLanguage,
      setCurrentLanguage,
      t,
      languages: [
        { code: 'en', name: 'English', flag: '🇬🇧' },
        { code: 'yo', name: 'Yoruba', flag: '🇳🇬' },
        { code: 'ha', name: 'Hausa', flag: '🇳🇬' },
        { code: 'ig', name: 'Igbo', flag: '🇳🇬' },
        { code: 'pi', name: 'Pidgin', flag: '🇳🇬' }
      ]
    }}>
      {children}
    </LanguageContext.Provider>
  );
}
