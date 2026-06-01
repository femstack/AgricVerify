import React, { useState } from 'react';
import { Shield, Scan, Hash, CheckCircle, XCircle, Camera, Smartphone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function InputVerification() {
  const [verificationMethod, setVerificationMethod] = useState('qr');
  const [productCode, setProductCode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const { t } = useLanguage();

  const mockProducts = {
    'AGR001234': {
      name: 'Premium NPK Fertilizer 50kg',
      manufacturer: 'FarmChem Nigeria Ltd',
      genuine: true,
      batchNumber: 'FC2024001',
      mfgDate: '2024-01-15',
      expDate: '2026-01-15',
      supplier: 'Green Valley Agro Store'
    },
    'AGR567890': {
      name: 'Super Growth Herbicide 1L',
      manufacturer: 'AgroSafe Industries',
      genuine: false,
      reason: 'This product code has been reported as counterfeit'
    },
    'AGR999888': {
      name: 'Organic Seed Treatment 500ml',
      manufacturer: 'BioFarm Solutions',
      genuine: true,
      batchNumber: 'BF2024078',
      mfgDate: '2024-02-20',
      expDate: '2025-02-20',
      supplier: 'Trusted Agro Center'
    }
  };

  const handleVerification = (code) => {
    const product = mockProducts[code];
    setVerificationResult(product || { genuine: false, reason: 'Product code not found in database' });
  };

  const simulateQRScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const codes = Object.keys(mockProducts);
      const randomCode = codes[Math.floor(Math.random() * codes.length)];
      setScanResult(randomCode);
      handleVerification(randomCode);
      setIsScanning(false);
    }, 2000);
  };

  const handleManualEntry = (e) => {
    e.preventDefault();
    if (productCode.trim()) {
      handleVerification(productCode.trim().toUpperCase());
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-lg mb-4">
          <Shield className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('verify')} Agricultural Inputs</h1>
        <p className="text-lg text-gray-600">
          Instantly verify the authenticity of your agricultural products
        </p>
      </div>

      {/* Verification Methods */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Choose Verification Method</h2>
        
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setVerificationMethod('qr')}
            className={`flex items-center space-x-4 p-6 rounded-lg border-2 transition-all ${
              verificationMethod === 'qr'
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-200 hover:border-green-300 hover:bg-green-50'
            }`}
          >
            <Scan className="w-8 h-8" />
            <div className="text-left">
              <div className="font-semibold">QR Code Scanner</div>
              <div className="text-sm opacity-75">Scan product QR code with camera</div>
            </div>
          </button>

          <button
            onClick={() => setVerificationMethod('manual')}
            className={`flex items-center space-x-4 p-6 rounded-lg border-2 transition-all ${
              verificationMethod === 'manual'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
            }`}
          >
            <Hash className="w-8 h-8" />
            <div className="text-left">
              <div className="font-semibold">Manual Entry</div>
              <div className="text-sm opacity-75">Enter product code manually</div>
            </div>
          </button>
        </div>

        {/* QR Scanner */}
        {verificationMethod === 'qr' && (
          <div className="text-center">
            <div className="bg-gray-100 rounded-lg p-12 mb-6">
              {isScanning ? (
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mb-4"></div>
                  <p className="text-gray-600">Scanning QR Code...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <Camera className="w-16 h-16 text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-4">Click to start camera and scan QR code</p>
                  <button
                    onClick={simulateQRScan}
                    className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Start Scanner
                  </button>
                </div>
              )}
            </div>
            {scanResult && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800">Scanned Code: <strong>{scanResult}</strong></p>
              </div>
            )}
          </div>
        )}

        {/* Manual Entry */}
        {verificationMethod === 'manual' && (
          <form onSubmit={handleManualEntry} className="space-y-6">
            <div>
              <label htmlFor="productCode" className="block text-sm font-medium text-gray-700 mb-2">
                Product Code
              </label>
              <input
                type="text"
                id="productCode"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                placeholder="Enter product code (e.g., AGR001234)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-600 transition-colors"
            >
              Verify Product
            </button>
          </form>
        )}
      </div>

      {/* Verification Result */}
      {verificationResult && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="text-center mb-6">
            {verificationResult.genuine ? (
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-green-700 mb-2">✅ {t('productGenuine')}</h3>
                <p className="text-gray-600">This product is verified as authentic</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <XCircle className="w-12 h-12 text-red-500" />
                </div>
                <h3 className="text-2xl font-bold text-red-700 mb-2">❌ {t('productFake')}</h3>
                <p className="text-gray-600">{verificationResult.reason}</p>
              </div>
            )}
          </div>

          {verificationResult.genuine && (
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Product Details</h4>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Name:</span> {verificationResult.name}</div>
                  <div><span className="font-medium">Manufacturer:</span> {verificationResult.manufacturer}</div>
                  <div><span className="font-medium">Batch:</span> {verificationResult.batchNumber}</div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Dates</h4>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Manufactured:</span> {verificationResult.mfgDate}</div>
                  <div><span className="font-medium">Expires:</span> {verificationResult.expDate}</div>
                  <div><span className="font-medium">Verified Supplier:</span> {verificationResult.supplier}</div>
                </div>
              </div>
            </div>
          )}

          {!verificationResult.genuine && (
            <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">What to do next:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Do not use this product</li>
                <li>• Report this incident to help other farmers</li>
                <li>• Contact the seller for a refund</li>
                <li>• Find verified suppliers in your area</li>
              </ul>
              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => window.location.href = '/report'}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                >
                  Report This Product
                </button>
                <button
                  onClick={() => window.location.href = '/suppliers'}
                  className="border border-red-600 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                >
                  Find Trusted Suppliers
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Help Section */}
      <div className="mt-12 bg-blue-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Need Help?</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <p className="font-medium mb-2">For QR Code Issues:</p>
            <ul className="space-y-1">
              <li>• Ensure good lighting</li>
              <li>• Hold phone steady</li>
              <li>• Clean camera lens</li>
            </ul>
          </div>
          <div>
            <p className="font-medium mb-2">For Manual Entry:</p>
            <ul className="space-y-1">
              <li>• Enter exact code as printed</li>
              <li>• Include all letters and numbers</li>
              <li>• Check for scratched-off areas</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}