import React, { useState, useEffect } from 'react';
import { Users, MapPin, Star, Phone, Globe, Filter, Search, Award, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function SupplierDatabase() {
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const { t } = useLanguage();

  const mockSuppliers = [
    {
      id: 1,
      name: 'Green Valley Agro Store',
      rating: 4.8,
      reviews: 124,
      location: 'Lagos, Nigeria',
      state: 'Lagos',
      category: 'Fertilizers',
      phone: '+234 803 123 4567',
      email: 'info@greenvalley.ng',
      website: 'www.greenvalley.ng',
      established: '2015',
      certifications: ['SON Certified', 'NAFDAC Approved', 'ISO 9001'],
      products: ['NPK Fertilizers', 'Urea', 'Organic Compost'],
      image: 'https://images.pexels.com/photos/2589654/pexels-photo-2589654.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Leading supplier of quality fertilizers and agricultural inputs across Lagos state.'
    },
    {
      id: 2,
      name: 'NorthStar Agro Solutions',
      rating: 4.6,
      reviews: 89,
      location: 'Kano, Nigeria',
      state: 'Kano',
      category: 'Seeds',
      phone: '+234 806 987 6543',
      email: 'contact@northstar.ng',
      website: 'www.northstar.ng',
      established: '2012',
      certifications: ['NACGRAB Certified', 'Seed Quality Assurance'],
      products: ['Hybrid Maize', 'Rice Seeds', 'Sorghum'],
      image: 'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Premium seed supplier with a focus on drought-resistant varieties for northern Nigeria.'
    },
    {
      id: 3,
      name: 'Delta AgriChem Ltd',
      rating: 4.9,
      reviews: 156,
      location: 'Warri, Delta',
      state: 'Delta',
      category: 'Pesticides',
      phone: '+234 812 345 6789',
      email: 'sales@deltaagrichem.ng',
      website: 'www.deltaagrichem.ng',
      established: '2010',
      certifications: ['NAFDAC Approved', 'WHO-GMP Certified'],
      products: ['Herbicides', 'Insecticides', 'Fungicides'],
      image: 'https://images.pexels.com/photos/4022092/pexels-photo-4022092.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Specialized in crop protection products with extensive coverage in the South-South region.'
    },
    {
      id: 4,
      name: 'Plateau Premium Feeds',
      rating: 4.7,
      reviews: 67,
      location: 'Jos, Plateau',
      state: 'Plateau',
      category: 'Animal Feed',
      phone: '+234 708 456 7890',
      email: 'info@plateaufeeds.ng',
      website: 'www.plateaufeeds.ng',
      established: '2018',
      certifications: ['SON Quality Mark', 'Halal Certified'],
      products: ['Poultry Feed', 'Fish Feed', 'Cattle Feed'],
      image: 'https://images.pexels.com/photos/1112080/pexels-photo-1112080.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: 'Quality animal feed manufacturer serving the Middle Belt region with nutritious products.'
    }
  ];

  const states = [
    'Lagos', 'Kano', 'Rivers', 'Kaduna', 'Oyo', 'Delta', 'Plateau', 'Anambra', 
    'Imo', 'Abia', 'Enugu', 'Cross River', 'Akwa Ibom', 'Edo', 'Ondo', 'Osun'
  ];

  const categories = ['All', 'Fertilizers', 'Seeds', 'Pesticides', 'Animal Feed', 'Tools', 'Equipment'];

  useEffect(() => {
    setSuppliers(mockSuppliers);
    setFilteredSuppliers(mockSuppliers);
  }, []);

  useEffect(() => {
    let filtered = suppliers;

    if (searchTerm) {
      filtered = filtered.filter(supplier =>
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.products.some(product => product.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedState) {
      filtered = filtered.filter(supplier => supplier.state === selectedState);
    }

    if (selectedCategory && selectedCategory !== 'All') {
      filtered = filtered.filter(supplier => supplier.category === selectedCategory);
    }

    setFilteredSuppliers(filtered);
  }, [searchTerm, selectedState, selectedCategory, suppliers]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-lg mb-4">
          <Users className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('suppliers')} Database</h1>
        <p className="text-lg text-gray-600">
          Find verified agricultural suppliers and agro-dealers near you
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search suppliers, products, or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All States</option>
            {states.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Suppliers Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSuppliers.map((supplier) => (
          <div
            key={supplier.id}
            className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            onClick={() => setSelectedSupplier(supplier)}
          >
            <div className="relative">
              <img
                src={supplier.image}
                alt={supplier.name}
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="absolute top-4 right-4 bg-white rounded-full px-3 py-1 flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-sm font-medium">{supplier.rating}</span>
              </div>
            </div>
            
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{supplier.name}</h3>
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="text-sm">{supplier.location}</span>
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  {supplier.category}
                </span>
                <div className="text-sm text-gray-500">
                  {supplier.reviews} reviews
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {supplier.certifications.slice(0, 2).map((cert, index) => (
                  <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                    {cert}
                  </span>
                ))}
                {supplier.certifications.length > 2 && (
                  <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                    +{supplier.certifications.length - 2} more
                  </span>
                )}
              </div>

              <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                {supplier.description}
              </p>

              <button className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredSuppliers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No suppliers found</h3>
          <p className="text-gray-500">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Supplier Detail Modal */}
      {selectedSupplier && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="relative">
              <img
                src={selectedSupplier.image}
                alt={selectedSupplier.name}
                className="w-full h-64 object-cover rounded-t-xl"
              />
              <button
                onClick={() => setSelectedSupplier(null)}
                className="absolute top-4 right-4 bg-white rounded-full p-2 hover:bg-gray-100 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedSupplier.name}</h2>
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="font-semibold">{selectedSupplier.rating}</span>
                  <span className="text-gray-500">({selectedSupplier.reviews})</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                        {selectedSupplier.location}
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 text-gray-400 mr-2" />
                        {selectedSupplier.phone}
                      </div>
                      <div className="flex items-center">
                        <Globe className="w-4 h-4 text-gray-400 mr-2" />
                        {selectedSupplier.website}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Business Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 text-gray-400 mr-2" />
                        Established {selectedSupplier.established}
                      </div>
                      <div className="flex items-center">
                        <Award className="w-4 h-4 text-gray-400 mr-2" />
                        {selectedSupplier.category} Specialist
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Certifications</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedSupplier.certifications.map((cert, index) => (
                        <span key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Products</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedSupplier.products.map((product, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                          {product}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                <p className="text-gray-600 leading-relaxed">{selectedSupplier.description}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-medium">
                  Contact Supplier
                </button>
                <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  View Products
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}