import React, { useState } from 'react';
import { BookOpen, Play, Headphones, FileText, Download, Eye, Clock, Star, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function FarmerEducation() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedContent, setSelectedContent] = useState(null);
  const { t, currentLanguage } = useLanguage();

  const educationalContent = [
    {
      id: 1,
      title: 'How to Identify Fake Fertilizers',
      category: 'verification',
      type: 'video',
      duration: '5:30',
      language: 'en',
      views: 1250,
      rating: 4.8,
      thumbnail: 'https://images.pexels.com/photos/2589649/pexels-photo-2589649.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Learn the key signs that indicate whether a fertilizer product is genuine or counterfeit.',
      content: 'Video content explaining visual inspection techniques, packaging verification, and price red flags.'
    },
    {
      id: 2,
      title: 'Bawo ni a ṣe mọ aje ti ko dara',
      category: 'verification',
      type: 'audio',
      duration: '8:15',
      language: 'yo',
      views: 890,
      rating: 4.6,
      thumbnail: 'https://images.pexels.com/photos/416978/pexels-photo-416978.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Kọ eko bii o ṣe le mọ aje ti ko dara ati ti o dara.',
      content: 'Audio guide in Yoruba explaining fertilizer quality identification techniques.'
    },
    {
      id: 3,
      title: 'Safe Pesticide Usage Guidelines',
      category: 'safety',
      type: 'infographic',
      duration: '3 min read',
      language: 'en',
      views: 2100,
      rating: 4.9,
      thumbnail: 'https://images.pexels.com/photos/4022049/pexels-photo-4022049.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Essential safety practices when handling and applying pesticides on your farm.',
      content: 'Comprehensive infographic covering protective equipment, application timing, and safety measures.'
    },
    {
      id: 4,
      title: 'Yadda ake amfani da maganin ciyawa',
      category: 'safety',
      type: 'video',
      duration: '7:20',
      language: 'ha',
      views: 1450,
      rating: 4.7,
      thumbnail: 'https://images.pexels.com/photos/1114690/pexels-photo-1114690.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Koyarwar yadda ake amfani da maganin ciyawa cikin aminci.',
      content: 'Video tutorial in Hausa on safe herbicide application techniques.'
    },
    {
      id: 5,
      title: 'Quality Seeds Selection Guide',
      category: 'quality',
      type: 'infographic',
      duration: '4 min read',
      language: 'en',
      views: 1780,
      rating: 4.8,
      thumbnail: 'https://images.pexels.com/photos/1459339/pexels-photo-1459339.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'How to choose high-quality seeds that will give you the best harvest.',
      content: 'Visual guide showing characteristics of good seeds vs poor quality seeds.'
    },
    {
      id: 6,
      title: 'Ọtụtụ mkpụrụ osisi dị mma',
      category: 'quality',
      type: 'audio',
      duration: '6:45',
      language: 'ig',
      views: 756,
      rating: 4.5,
      thumbnail: 'https://images.pexels.com/photos/1105019/pexels-photo-1105019.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Mụta ka esi họrọ mkpụrụ osisi dị mma maka ubi gị.',
      content: 'Audio guide in Igbo on selecting quality seeds for better yields.'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Topics', icon: BookOpen, color: 'text-gray-600' },
    { id: 'verification', name: 'Product Verification', icon: Eye, color: 'text-green-600' },
    { id: 'safety', name: 'Safety Guidelines', icon: AlertTriangle, color: 'text-orange-600' },
    { id: 'quality', name: 'Quality Assessment', icon: Star, color: 'text-blue-600' }
  ];

  const filteredContent = selectedCategory === 'all' 
    ? educationalContent 
    : educationalContent.filter(item => item.category === selectedCategory);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return Play;
      case 'audio': return Headphones;
      case 'infographic': return FileText;
      default: return BookOpen;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'video': return 'bg-red-100 text-red-600';
      case 'audio': return 'bg-purple-100 text-purple-600';
      case 'infographic': return 'bg-blue-100 text-blue-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-lg mb-4">
          <BookOpen className="w-8 h-8 text-purple-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('educationHub')}</h1>
        <p className="text-lg text-gray-600">
          Learn how to identify genuine products and improve your farming practices
        </p>
      </div>

      {/* Categories */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
                  selectedCategory === category.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50'
                }`}
              >
                <Icon className={`w-8 h-8 mb-2 ${selectedCategory === category.id ? 'text-purple-600' : category.color}`} />
                <span className={`text-sm font-medium text-center ${
                  selectedCategory === category.id ? 'text-purple-700' : 'text-gray-700'
                }`}>
                  {category.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContent.map((item) => {
          const TypeIcon = getTypeIcon(item.type);
          return (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setSelectedContent(item)}
            >
              <div className="relative">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-48 object-cover rounded-t-xl"
                />
                <div className={`absolute top-4 left-4 ${getTypeColor(item.type)} rounded-full p-2`}>
                  <TypeIcon className="w-4 h-4" />
                </div>
                <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
                  {item.duration}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{item.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.description}</p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{item.views.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span>{item.rating}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
                    {item.language.toUpperCase()}
                  </span>
                  <button className="text-purple-600 hover:text-purple-700 font-medium text-sm">
                    {item.type === 'video' ? 'Watch' : item.type === 'audio' ? 'Listen' : 'Read'} →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Content Detail Modal */}
      {selectedContent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-screen overflow-y-auto">
            <div className="relative">
              <img
                src={selectedContent.thumbnail}
                alt={selectedContent.title}
                className="w-full h-64 object-cover rounded-t-xl"
              />
              <button
                onClick={() => setSelectedContent(null)}
                className="absolute top-4 right-4 bg-white rounded-full p-2 hover:bg-gray-100 transition-colors"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  {React.createElement(getTypeIcon(selectedContent.type), { className: "w-4 h-4" })}
                  <span className="capitalize">{selectedContent.type}</span>
                  <span>•</span>
                  <span>{selectedContent.duration}</span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedContent.title}</h2>
              
              <div className="flex items-center space-x-4 mb-6 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Eye className="w-4 h-4" />
                  <span>{selectedContent.views.toLocaleString()} views</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span>{selectedContent.rating}</span>
                </div>
                <span className="bg-gray-100 px-2 py-1 rounded">
                  {selectedContent.language.toUpperCase()}
                </span>
              </div>

              <p className="text-gray-700 leading-relaxed mb-6">{selectedContent.description}</p>

              <div className="bg-gray-100 rounded-lg p-8 text-center mb-6">
                {React.createElement(getTypeIcon(selectedContent.type), { 
                  className: "w-16 h-16 text-gray-400 mx-auto mb-4" 
                })}
                <p className="text-gray-600 mb-4">
                  {selectedContent.type === 'video' ? 'Video Player' : 
                   selectedContent.type === 'audio' ? 'Audio Player' : 'Interactive Content'}
                </p>
                <p className="text-sm text-gray-500">{selectedContent.content}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium flex items-center justify-center space-x-2">
                  <Play className="w-5 h-5" />
                  <span>Start Learning</span>
                </button>
                <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center justify-center space-x-2">
                  <Download className="w-5 h-5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Language Filter */}
      <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Content in Your Language</h3>
        <div className="flex flex-wrap gap-3">
          {['en', 'yo', 'ha', 'ig', 'pi'].map(lang => {
            const langNames = {
              en: 'English',
              yo: 'Yoruba',
              ha: 'Hausa',
              ig: 'Igbo',
              pi: 'Pidgin'
            };
            const count = educationalContent.filter(item => item.language === lang).length;
            return (
              <div key={lang} className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-600">{langNames[lang]}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Offline Access */}
      <div className="mt-8 bg-green-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-green-900 mb-4">Offline Access</h3>
        <p className="text-green-800 mb-4">
          Download content for offline viewing when internet connection is limited
        </p>
        <button className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center space-x-2">
          <Download className="w-5 h-5" />
          <span>Download All Content</span>
        </button>
      </div>
    </div>
  );
}