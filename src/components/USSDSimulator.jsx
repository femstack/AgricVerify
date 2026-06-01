import React, { useState } from 'react';
import { Phone, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function USSDSimulator({ onClose }) {
  const [currentMenu, setCurrentMenu] = useState('main');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [verificationResult, setVerificationResult] = useState(null);
  const { t, currentLanguage } = useLanguage();

  const menus = {
    main: {
      title: 'AgriVerify USSD',
      options: [
        { key: '1', text: 'Verify Product', action: () => setCurrentMenu('verify') },
        { key: '2', text: 'Find Suppliers', action: () => setCurrentMenu('suppliers') },
        { key: '3', text: 'Report Fake', action: () => setCurrentMenu('report') },
        { key: '4', text: 'Language', action: () => setCurrentMenu('language') },
        { key: '0', text: 'Exit', action: onClose }
      ]
    },
    verify: {
      title: 'Product Verification',
      options: [
        { key: '1', text: 'Enter Product Code', action: () => setCurrentMenu('enterCode') },
        { key: '2', text: 'Recent Verifications', action: () => setCurrentMenu('recent') },
        { key: '#', text: 'Back to Main Menu', action: () => setCurrentMenu('main') }
      ]
    },
    suppliers: {
      title: 'Find Suppliers',
      options: [
        { key: '1', text: 'Lagos Suppliers', action: () => setCurrentMenu('lagosSuppliers') },
        { key: '2', text: 'Kano Suppliers', action: () => setCurrentMenu('kanoSuppliers') },
        { key: '3', text: 'All States', action: () => setCurrentMenu('allStates') },
        { key: '#', text: 'Back to Main Menu', action: () => setCurrentMenu('main') }
      ]
    },
    report: {
      title: 'Report Fake Product',
      options: [
        { key: '1', text: 'New Report', action: () => setCurrentMenu('newReport') },
        { key: '2', text: 'Track Report', action: () => setCurrentMenu('trackReport') },
        { key: '#', text: 'Back to Main Menu', action: () => setCurrentMenu('main') }
      ]
    },
    language: {
      title: 'Select Language',
      options: [
        { key: '1', text: 'English', action: () => { setCurrentMenu('main'); } },
        { key: '2', text: 'Yoruba', action: () => { setCurrentMenu('main'); } },
        { key: '3', text: 'Hausa', action: () => { setCurrentMenu('main'); } },
        { key: '4', text: 'Igbo', action: () => { setCurrentMenu('main'); } },
        { key: '5', text: 'Pidgin', action: () => { setCurrentMenu('main'); } },
        { key: '#', text: 'Back to Main Menu', action: () => setCurrentMenu('main') }
      ]
    },
    enterCode: {
      title: 'Enter Product Code',
      isInput: true,
      placeholder: 'Type product code (e.g., AGR001234)',
      onSubmit: (code) => {
        const mockResults = {
          'AGR001234': { genuine: true, name: 'NPK Fertilizer 50kg', supplier: 'Green Valley' },
          'AGR567890': { genuine: false, name: 'Unknown Product', reason: 'Code not found' }
        };
        const result = mockResults[code.toUpperCase()] || { genuine: false, reason: 'Invalid code' };
        setVerificationResult(result);
        setCurrentMenu('verifyResult');
      }
    },
    verifyResult: {
      title: verificationResult?.genuine ? '✅ Genuine Product' : '❌ Fake/Unknown',
      content: verificationResult?.genuine 
        ? `Product: ${verificationResult.name}\nSupplier: ${verificationResult.supplier}\nStatus: VERIFIED GENUINE`
        : `Reason: ${verificationResult?.reason}\n⚠️ DO NOT USE THIS PRODUCT\nReport: SMS FAKE to 12345`,
      options: [
        { key: '1', text: 'Verify Another', action: () => setCurrentMenu('enterCode') },
        { key: '#', text: 'Main Menu', action: () => setCurrentMenu('main') }
      ]
    }
  };

  const currentMenuData = menus[currentMenu];

  const handleKeyPress = (key) => {
    if (currentMenuData.isInput) {
      if (key === 'send') {
        if (input.trim()) {
          currentMenuData.onSubmit(input);
          setInput('');
        }
      } else if (key === 'clear') {
        setInput('');
      } else {
        setInput(prev => prev + key);
      }
    } else {
      const option = currentMenuData.options?.find(opt => opt.key === key);
      if (option) {
        setHistory([...history, { menu: currentMenu, title: currentMenuData.title }]);
        option.action();
      }
    }
  };

  const goBack = () => {
    if (history.length > 0) {
      const lastMenu = history[history.length - 1];
      setCurrentMenu(lastMenu.menu);
      setHistory(history.slice(0, -1));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl p-4 max-w-sm w-full">
        {/* Phone Header */}
        <div className="bg-black text-green-400 rounded-lg p-4 mb-4 font-mono">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs">USSD</span>
            <span className="text-xs">●●●●●</span>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold">*347*43*74#</div>
          </div>
        </div>

        {/* Screen */}
        <div className="bg-green-900 text-green-100 rounded-lg p-4 h-80 overflow-y-auto mb-4 font-mono text-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">{currentMenuData.title}</h3>
            {history.length > 0 && (
              <button
                onClick={goBack}
                className="text-xs bg-green-700 px-2 py-1 rounded hover:bg-green-600"
              >
                ← Back
              </button>
            )}
          </div>

          {currentMenuData.content && (
            <div className="mb-4 whitespace-pre-line text-green-200">
              {currentMenuData.content}
            </div>
          )}

          {currentMenuData.isInput ? (
            <div className="mb-4">
              <div className="text-green-300 mb-2">{currentMenuData.placeholder}</div>
              <div className="bg-green-800 p-2 rounded">
                <span className="text-green-100">{input}</span>
                <span className="animate-pulse">_</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {currentMenuData.options?.map((option) => (
                <div key={option.key} className="text-green-200">
                  {option.key}. {option.text}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
            <button
              key={key}
              onClick={() => handleKeyPress(key)}
              className="bg-gray-700 hover:bg-gray-600 text-white rounded-lg h-12 font-mono font-bold transition-colors"
            >
              {key}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => handleKeyPress('send')}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 font-medium transition-colors"
          >
            Send
          </button>
          <button
            onClick={() => handleKeyPress('clear')}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-lg py-3 font-medium transition-colors"
          >
            Clear
          </button>
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-700 text-white rounded-lg px-4 py-3 font-medium transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-4 text-center text-gray-400 text-xs">
          Dial *347*43*74# on your phone to access this service
        </div>
      </div>
    </div>
  );
}