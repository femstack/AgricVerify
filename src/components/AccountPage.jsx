import React, { useState, useEffect } from 'react';
import { User, Settings, Shield, FileText, Star, Phone, Mail, MapPin, Calendar, Award, AlertTriangle, BookOpen} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from "react-router-dom";
// import { getMyReports } from "../api/api";
import API from "../api/api"; 

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const { user, login, register, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);

const [formData, setFormData] = useState({
  email: "",
  password: "",
  name: "",
  phone: "",
  location: { state: "", city: "" }, // ✅ object, not string
  farmSize: "",
  primaryCrops: "",
  role: "farmer",
});

  

  // 🔹 Fetch reports when tab = "reports"
 useEffect(() => {
  const fetchReports = async () => {
    if (activeTab !== "reports") return;

    setLoadingReports(true);
    try {
      const res = await API.get("/reports", { withCredentials: true });

      // Normalize response
      const fetchedReports = Array.isArray(res.data?.data)
        ? res.data.data
        : res.data?.data?.reports || [];

        console.log("📌 Reports API response:", res.data);
      setReports(fetchedReports);
    } catch (err) {
      console.error("❌ Failed to fetch reports:", err.response?.data || err.message);
      setReports([]); // fallback to empty array
    } finally {
      setLoadingReports(false);
    }
  };

  fetchReports();
}, [activeTab]);


  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

const handleAuth = async (e) => {
  e.preventDefault();

  try {
    if (isLogin) {
      console.log("📌 Login payload:", { email: formData.email, password: formData.password });
      const res = await login({ email: formData.email, password: formData.password });
      console.log("✅ Login success:", res);
    } else {
      console.log("📌 Register payload:", formData);
      const res = await register(formData);
      console.log("✅ Register success:", res);
    }
  } catch (err) {
    console.error("❌ Auth error:", err);
  }
};



  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'reports', name: 'My Reports', icon: FileText },
    { id: 'activity', name: 'Activity', icon: Shield },
    { id: 'settings', name: 'Settings', icon: Settings }
  ];

  const mockReports = [
    {
      id: 'RF123456',
      productName: 'Fake NPK Fertilizer',
      status: 'Under Investigation',
      date: '2024-01-15',
      severity: 'High'
    },
    {
      id: 'RF789012',
      productName: 'Suspicious Herbicide',
      status: 'Verified Fake',
      date: '2024-01-10',
      severity: 'Medium'
    }
  ];

  const mockActivity = [
    { type: 'verification', item: 'Verified NPK Fertilizer', date: '2024-01-20' },
    { type: 'report', item: 'Reported fake pesticide', date: '2024-01-15' },
    { type: 'education', item: 'Completed seed selection course', date: '2024-01-12' },
    { type: 'supplier', item: 'Added Green Valley to favorites', date: '2024-01-08' }
  ];

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-lg mb-4">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isLogin ? 'Welcome Back' : 'Join AgriVerify'}
            </h1>
            <p className="text-lg text-gray-600">
              {isLogin ? 'Sign in to your account' : 'Create your account to get started'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

               <div>
  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
  <input
    type="text"
    name="city"
    value={formData.location.city}
    onChange={(e) =>
      setFormData({
        ...formData,
        location: { ...formData.location, city: e.target.value },
      })
    }
    required
    placeholder="Enter city"
    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  />
</div>

<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
  <input
    type="text"
    name="state"
    value={formData.location.state}
    onChange={(e) =>
      setFormData({
        ...formData,
        location: { ...formData.location, state: e.target.value },
      })
    }
    required
    placeholder="Enter state"
    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  />
</div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Account Type</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="farmer">Farmer</option>
                    <option value="supplier">Supplier/Agro-dealer</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-600 transition-colors"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    );
  } else {

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600">{user.email}</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-medium capitalize">
                  {user.role}
                </span>
                <span className="text-gray-500 text-sm">
  {user.location.state} {user.location.city ? `, ${user.location.city}` : ""}
</span>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition-colors font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={user.email}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={user.phone || '+234 803 123 4567'}
                      disabled={!isEditing}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                        isEditing ? 'bg-white' : 'bg-gray-50'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                   <input
  type="text"
  value={`${user.location?.state || ""}, ${user.location?.city || ""}`}
  disabled={!isEditing}
  className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
    isEditing ? "bg-white" : "bg-gray-50"
  }`}
/>
                  </div>
                </div>

                <div className="space-y-4">
                  {user.role === 'farmer' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Farm Size</label>
                        <input
                          type="text"
                          value="2.5 hectares"
                          disabled={!isEditing}
                          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                            isEditing ? 'bg-white' : 'bg-gray-50'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Primary Crops</label>
                        <input
                          type="text"
                          value="Maize, Rice, Cassava"
                          disabled={!isEditing}
                          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                            isEditing ? 'bg-white' : 'bg-gray-50'
                          }`}
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
                    <input
                      type="text"
                      value="January 2024"
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex space-x-4">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}

{activeTab === 'reports' && (
  <div className="space-y-6">
    <h2 className="text-xl font-semibold text-gray-900">My Reports</h2>

    {loadingReports ? (
      <p className="text-gray-500">Loading reports...</p>
    ) : reports.length === 0 ? (
      <p className="text-gray-500">You haven’t submitted any reports yet.</p>
    ) : (
      <div className="space-y-4">
        {reports.map((report) => (
          <div key={report._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{report.productName}</h3>
                <p className="text-sm text-gray-600">Report ID: {report._id}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    report.status === 'Under Investigation' ? 'bg-yellow-100 text-yellow-800' :
                    report.status === 'Verified Fake' ? 'bg-red-100 text-red-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {report.status}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    report.severity === 'High' ? 'bg-red-100 text-red-800' :
                    report.severity === 'Medium' ? 'bg-orange-100 text-orange-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {report.severity} Severity
                  </span>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {new Date(report.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
              
              <div className="space-y-4">
                {mockActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      activity.type === 'verification' ? 'bg-green-100' :
                      activity.type === 'report' ? 'bg-orange-100' :
                      activity.type === 'education' ? 'bg-purple-100' :
                      'bg-blue-100'
                    }`}>
                      {activity.type === 'verification' && <Shield className="w-5 h-5 text-green-600" />}
                      {activity.type === 'report' && <AlertTriangle className="w-5 h-5 text-orange-600" />}
                      {activity.type === 'education' && <BookOpen className="w-5 h-5 text-purple-600" />}
                      {activity.type === 'supplier' && <Star className="w-5 h-5 text-blue-600" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{activity.item}</p>
                      <p className="text-sm text-gray-500">{activity.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
              
              <div className="space-y-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Notifications</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-gray-700">Email notifications for verification results</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-gray-700">SMS alerts for important updates</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Weekly educational content digest</span>
                    </label>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Privacy</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-gray-700">Share location for nearby supplier recommendations</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Allow profile to be visible to suppliers</span>
                    </label>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Data Management</h3>
                  <div className="space-y-3">
                    <button className="text-blue-600 hover:text-blue-700 font-medium">
                      Download my data
                    </button>
                    <br />
                    <button className="text-red-600 hover:text-red-700 font-medium">
                      Delete my account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
}