import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Shield, 
  Users, 
  AlertTriangle, 
  BookOpen, 
  User, 
  Settings,
  Menu,
  X,
  Globe,
  Phone
} from 'lucide-react';

// Components
import Homepage from './components/HomePage';
import InputVerification from './components/InputVerification';
import SupplierDatabase from './components/SupplierDatabase';
import CounterfeitReporting from './components/CounterfeitReporting';
import FarmerEducation from './components/FarmerEducation';
import AccountPage from './components/AccountPage';
import AdminDashboard from './components/AdminDashboard';
import LanguageSelector from './components/LanguageSelector';
import USSDSimulator from './components/USSDSimulator';

// Context
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';

function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUSSD, setShowUSSD] = useState(false);
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();

  const navigationItems = [
    { path: '/', icon: Home, label: t('home'), key: 'home' },
    { path: '/verify', icon: Shield, label: t('verify'), key: 'verify' },
    { path: '/suppliers', icon: Users, label: t('suppliers'), key: 'suppliers' },
    { path: '/report', icon: AlertTriangle, label: t('report'), key: 'report' },
    { path: '/learn', icon: BookOpen, label: t('learn'), key: 'learn' },
    { path: '/account', icon: User, label: t('account'), key: 'account' },
  ];

  if (user?.role === 'admin') {
    navigationItems.push({ path: '/admin', icon: Settings, label: t('admin'), key: 'admin' });
  }

  return (
    <>
      <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">AgriVerify</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.key}
                    to={item.path}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-green-100 text-green-700' 
                        : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right side buttons */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowUSSD(true)}
                className="hidden sm:flex items-center space-x-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span className="text-sm font-medium">USSD</span>
              </button>
              
              <LanguageSelector />

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200">
              <div className="flex flex-col space-y-2">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.key}
                      to={item.path}
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive 
                          ? 'bg-green-100 text-green-700' 
                          : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}
                <button
                  onClick={() => {
                    setShowUSSD(true);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center space-x-3 px-4 py-3 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  <span className="font-medium">USSD Access</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* USSD Simulator Modal */}
      {showUSSD && (
        <USSDSimulator onClose={() => setShowUSSD(false)} />
      )}
    </>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="pb-20 md:pb-8">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/verify" element={<InputVerification />} />
          <Route path="/suppliers" element={<SupplierDatabase />} />
          <Route path="/report" element={<CounterfeitReporting />} />
          <Route path="/learn" element={<FarmerEducation />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <AppContent />
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;