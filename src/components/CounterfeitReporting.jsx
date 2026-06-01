import React, { useState } from 'react';
import { AlertTriangle, Camera, MapPin, Upload, FileText, Phone, CheckCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { submitReport } from "../api/api";
import API from "../api/api"; 

export default function CounterfeitReporting() {
  const [formData, setFormData] = useState({
    productName: '',
    productCode: '',
    supplierName: '',
    location: '',
    description: '',
    severity: 'medium'
  });
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { t } = useLanguage();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file)
    }));
    setUploadedImages([...uploadedImages, ...newImages]);
  };

  const removeImage = (id) => {
    setUploadedImages(uploadedImages.filter(img => img.id !== id));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const payload = {
    productDetails: {
      name: formData.productName,
      code: formData.productCode || ""
    },
    incident: {
      description: formData.description,
      severity: formData.severity
    },
    location: {
      coordinates: formData.coordinates
        ? Array.isArray(formData.coordinates)
          ? formData.coordinates.map(Number)
          : formData.coordinates.split(",").map((c) => Number(c.trim()))
        : [0, 0],  // ✅ default value
      state: formData.state || "Unknown", // ✅ must always exist
      address: formData.location || ""
    },
    isAnonymous: formData.isAnonymous || false
  };

  try {
    setIsSubmitting(true);

    const res = await API.post("/reports", payload, { withCredentials: true });

    console.log("✅ Report submitted:", res.data);
    alert("✅ Report submitted successfully!");
    setIsSubmitting(false);
    setSubmitted(true);
  } catch (err) {
    setIsSubmitting(false);
    console.error("❌ Submission error:", err.response?.data || err.message);
    alert(err.response?.data?.message || "❌ Failed to submit report. Please try again.");
  }
};





  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData({
          ...formData,
          location: `Lat: ${position.coords.latitude.toFixed(6)}, Lng: ${position.coords.longitude.toFixed(6)}`
        });
      });
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Report Submitted Successfully</h2>
          <p className="text-gray-600 mb-6">
            Thank you for helping protect the farming community. Your report has been recorded and will be investigated by our team.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 font-medium">Report ID: #RF{Date.now().toString().slice(-6)}</p>
            <p className="text-blue-600 text-sm mt-1">You can track the status of your report in your account</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  productName: '',
                  productCode: '',
                  supplierName: '',
                  location: '',
                  description: '',
                  severity: 'medium'
                });
                setUploadedImages([]);
              }}
              className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-medium"
            >
              Submit Another Report
            </button>
            <button
              onClick={() => window.location.href = '/account'}
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              View My Reports
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-lg mb-4">
          <AlertTriangle className="w-8 h-8 text-orange-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('reportCounterfeit')} Products</h1>
        <p className="text-lg text-gray-600">
          Help protect other farmers by reporting suspicious agricultural products
        </p>
      </div>

      {/* Report Form */}
<form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 space-y-6">
  <div className="grid md:grid-cols-2 gap-6">
    {/* Product Name */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Product Name *
      </label>
      <input
        type="text"
        name="productName"
        value={formData.productName}
        onChange={handleInputChange}
        required
        placeholder="e.g., NPK Fertilizer"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Product Code */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Product Code
      </label>
      <input
        type="text"
        name="productCode"
        value={formData.productCode}
        onChange={handleInputChange}
        placeholder="e.g., AGR001234"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Product Category */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Product Category
      </label>
      <input
        type="text"
        name="category"
        value={formData.category}
        onChange={handleInputChange}
        placeholder="e.g., Fertilizer"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Suspected Manufacturer */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Suspected Manufacturer
      </label>
      <input
        type="text"
        name="suspectedManufacturer"
        value={formData.suspectedManufacturer}
        onChange={handleInputChange}
        placeholder="e.g., XYZ Agrochemicals"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Supplier/Store Name */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Supplier/Store Name
      </label>
      <input
        type="text"
        name="supplierName"
        value={formData.supplierName}
        onChange={handleInputChange}
        placeholder="Where did you buy this product?"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Purchase Price */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Purchase Price (₦)
      </label>
      <input
        type="number"
        name="purchasePrice"
        value={formData.purchasePrice}
        onChange={handleInputChange}
        placeholder="Enter amount"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Purchase Date */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Purchase Date
      </label>
      <input
        type="date"
        name="purchaseDate"
        value={formData.purchaseDate}
        onChange={handleInputChange}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>
  </div>

  {/* Severity */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Severity Level *
    </label>
    <select
      name="severity"
      value={formData.severity}
      onChange={handleInputChange}
      required
      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
    >
      <option value="low">Low - Suspicious packaging</option>
      <option value="medium">Medium - Poor product quality</option>
      <option value="high">High - Confirmed fake product</option>
      <option value="critical">Critical - Caused crop damage</option>
    </select>
  </div>

  {/* Damage Type */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Damage Type
    </label>
    <select
      name="damageType"
      value={formData.damageType}
      onChange={handleInputChange}
      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
    >
      <option value="">-- Select if applicable --</option>
      <option value="crop_damage">Crop Damage</option>
      <option value="financial_loss">Financial Loss</option>
      <option value="health_concern">Health Concern</option>
      <option value="poor_quality">Poor Quality</option>
      <option value="packaging_issues">Packaging Issues</option>
    </select>
  </div>

  {/* Description */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Description *
    </label>
    <textarea
      name="description"
      value={formData.description}
      onChange={handleInputChange}
      required
      rows={4}
      placeholder="Describe what made you suspect this product is fake..."
      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
    />
  </div>

  {/* Location Section */}
  <div className="grid md:grid-cols-2 gap-6">
    {/* State */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        State *
      </label>
      <input
        type="text"
        name="state"
        value={formData.state}
        onChange={handleInputChange}
        required
        placeholder="e.g., Lagos"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* LGA */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        LGA
      </label>
      <input
        type="text"
        name="lga"
        value={formData.lga}
        onChange={handleInputChange}
        placeholder="e.g., Ikeja"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Address */}
    <div className="md:col-span-2">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Address
      </label>
      <input
        type="text"
        name="location"
        value={formData.location}
        onChange={handleInputChange}
        placeholder="Street or Village address"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* Landmark */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Landmark
      </label>
      <input
        type="text"
        name="landmark"
        value={formData.landmark}
        onChange={handleInputChange}
        placeholder="Nearby known place"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
      />
    </div>

    {/* GPS Coordinates */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        GPS Coordinates *
      </label>
      <div className="flex">
        <input
          type="text"
          name="coordinates"
          value={formData.location}
          onChange={handleInputChange}
          required
          placeholder="Latitude, Longitude"
          className="flex-1 px-4 py-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        />
        <button
          type="button"
          onClick={getCurrentLocation}
          className="bg-gray-100 border border-l-0 border-gray-300 px-4 py-3 rounded-r-lg hover:bg-gray-200 transition-colors"
        >
          <MapPin className="w-5 h-5 text-gray-600" />
        </button>
      </div>
    </div>
  </div>

  {/* Evidence Photos */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Evidence Photos
    </label>
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 transition-colors">
      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <p className="text-gray-600 mb-4">Upload photos of the product, packaging, or damage</p>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
        id="image-upload"
      />
      <label
        htmlFor="image-upload"
        className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors cursor-pointer inline-flex items-center space-x-2"
      >
        <Upload className="w-5 h-5" />
        <span>Choose Photos</span>
      </label>
    </div>

    {uploadedImages.length > 0 && (
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        {uploadedImages.map((image) => (
          <div key={image.id} className="relative group">
            <img
              src={image.url}
              alt={image.name}
              className="w-full h-24 object-cover rounded-lg"
            />
            <button
              type="button"
              onClick={() => removeImage(image.id)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    )}
  </div>

  {/* Submit Button */}
  <div className="pt-6 border-t border-gray-200">
    <button
      type="submit"
      disabled={isSubmitting}
      className="w-full bg-orange-500 text-white py-4 rounded-lg font-semibold text-lg hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
    >
      {isSubmitting ? (
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
          Submitting Report...
        </div>
      ) : (
        "Submit Report"
      )}
    </button>
  </div>
</form>


      {/* Help Section */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Reporting Guidelines</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-blue-800">
          <div>
            <p className="font-medium mb-2">What to Include:</p>
            <ul className="space-y-1">
              <li>• Clear photos of product and packaging</li>
              <li>• Exact location where you bought it</li>
              <li>• Details about suspicious signs</li>
              <li>• Any crop damage or poor results</li>
            </ul>
          </div>
          <div>
            <p className="font-medium mb-2">Your Privacy:</p>
            <ul className="space-y-1">
              <li>• All reports are confidential</li>
              <li>• Personal information is protected</li>
              <li>• You can report anonymously</li>
              <li>• Data helps protect all farmers</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}