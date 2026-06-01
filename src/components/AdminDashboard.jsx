import React, { useEffect, useState } from 'react';
import { BarChart3, Users, AlertTriangle, TrendingUp, Eye, CheckCircle, XCircle, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import API from "../api/api";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const { user } = useAuth();
  const { t } = useLanguage();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
    const fetchReports = async () => {
  try {
    const res = await API.get("/reports");
    console.log("📌 Admin Reports API response:", res.data);

    // Access the correct array
    const fetchedReports = Array.isArray(res.data?.data?.reports)
      ? res.data.data.reports
      : [];

    setReports(fetchedReports);
  } catch (err) {
    console.error("❌ Failed to fetch reports:", err.response?.data || err.message);
    setReports([]);
  } finally {
    setLoading(false);
  }
};


    fetchReports();
  }, []);

  // Redirect if not admin
  if (user?.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access the admin dashboard.</p>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Verifications', value: '15,247', change: '+12%', icon: Eye, color: 'bg-blue-500' },
    { label: 'Active Suppliers', value: '1,234', change: '+8%', icon: Users, color: 'bg-green-500' },
    { label: 'Reports This Month', value: '89', change: '-5%', icon: AlertTriangle, color: 'bg-orange-500' },
    { label: 'Fake Products Found', value: '156', change: '+15%', icon: XCircle, color: 'bg-red-500' }
  ];

  const recentReports = [
    {
      id: 'RF123456',
      productName: 'NPK Fertilizer 50kg',
      location: 'Lagos, Nigeria',
      severity: 'High',
      status: 'Under Review',
      date: '2024-01-20'
    },
    {
      id: 'RF789012',
      productName: 'Herbicide Glyphosate',
      location: 'Kano, Nigeria',
      severity: 'Medium',
      status: 'Verified Fake',
      date: '2024-01-19'
    },
    {
      id: 'RF345678',
      productName: 'Hybrid Maize Seeds',
      location: 'Delta, Nigeria',
      severity: 'Low',
      status: 'Investigating',
      date: '2024-01-18'
    }
  ];

  const pendingSuppliers = [
    {
      id: 1,
      name: 'AgroTech Solutions Ltd',
      location: 'Abuja, FCT',
      category: 'Equipment',
      submissionDate: '2024-01-15',
      documents: 'Complete'
    },
    {
      id: 2,
      name: 'Northern Seeds Co',
      location: 'Kaduna, Nigeria',
      category: 'Seeds',
      submissionDate: '2024-01-12',
      documents: 'Pending'
    }
  ];

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'reports', name: 'Manage Reports', icon: AlertTriangle },
    { id: 'suppliers', name: 'Manage Suppliers', icon: Users },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-lg text-gray-600">
          Monitor platform activity and manage content
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg mb-8">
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
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <span className={`text-sm font-medium ${
                          stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stat.change}
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Activity */}
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reports</h3>
                  <div className="space-y-3">
                    {recentReports.slice(0, 3).map((report) => (
                      <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{report.productName}</div>
                          <div className="text-sm text-gray-600">{report.location}</div>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            report.severity === 'High' ? 'bg-red-100 text-red-800' :
                            report.severity === 'Medium' ? 'bg-orange-100 text-orange-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {report.severity}
                          </span>
                          <div className="text-xs text-gray-500 mt-1">{report.date}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Approvals</h3>
                  <div className="space-y-3">
                    {pendingSuppliers.map((supplier) => (
                      <div key={supplier.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{supplier.name}</div>
                          <div className="text-sm text-gray-600">{supplier.location}</div>
                        </div>
                        <div className="flex space-x-2">
                          <button className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition-colors">
                            Approve
                          </button>
                          <button className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors">
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reports Management Tab */}
          {activeTab === 'reports' && (
              <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Counterfeit Reports</h2>
        <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
          <option value="all">All Status</option>
          <option value="pending">Pending Review</option>
          <option value="investigating">Under Investigation</option>
          <option value="verified">Verified Fake</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading reports...</p>
      ) : reports.length === 0 ? (
        <p className="text-gray-500">No reports found.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report._id}
              className="border border-gray-200 rounded-lg p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {report.productDetails?.name || "Unknown Product"}
                </h3>
                <div className="flex items-center space-x-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      report.status === "Under Review"
                        ? "bg-yellow-100 text-yellow-800"
                        : report.status === "Verified Fake"
                        ? "bg-red-100 text-red-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {report.status}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      report.incident?.severity === "High"
                        ? "bg-red-100 text-red-800"
                        : report.incident?.severity === "Medium"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {report.incident?.severity || "Low"}
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center space-x-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{report.location?.state || "Unknown Location"}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="text-gray-600">ID: {report._id}</div>
              </div>

              <div className="flex space-x-3">
                <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                  View Details
                </button>
                <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium">
                  Mark as Verified
                </button>
                <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  Request More Info
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
          )}

          {/* Suppliers Management Tab */}
          {activeTab === 'suppliers' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Supplier Management</h2>
                <button className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium">
                  Add Supplier
                </button>
              </div>

              <div className="space-y-4">
                {pendingSuppliers.map((supplier) => (
                  <div key={supplier.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{supplier.name}</h3>
                        <p className="text-gray-600">{supplier.location}</p>
                      </div>
                      <div className="text-right">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {supplier.category}
                        </span>
                        <div className="text-sm text-gray-500 mt-1">
                          Submitted: {supplier.submissionDate}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          supplier.documents === 'Complete' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          Documents: {supplier.documents}
                        </span>
                      </div>
                      <div className="flex space-x-3">
                        <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                          Review
                        </button>
                        <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium">
                          Approve
                        </button>
                        <button className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm font-medium">
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <h2 className="text-xl font-semibold text-gray-900">Platform Analytics</h2>

              {/* Charts Placeholder */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Trends</h3>
                  <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                      <p>Chart showing verification trends over time</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Fake Product Hotspots</h3>
                  <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <MapPin className="w-12 h-12 mx-auto mb-2" />
                      <p>Heatmap of counterfeit reports by region</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Insights */}
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="font-semibold text-blue-900 mb-2">Top Risk Areas</h4>
                  <ul className="text-blue-800 text-sm space-y-1">
                    <li>1. Lagos - 23 reports</li>
                    <li>2. Kano - 18 reports</li>
                    <li>3. Rivers - 15 reports</li>
                  </ul>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <h4 className="font-semibold text-green-900 mb-2">Most Verified Products</h4>
                  <ul className="text-green-800 text-sm space-y-1">
                    <li>1. NPK Fertilizers - 4,250</li>
                    <li>2. Herbicides - 3,180</li>
                    <li>3. Seeds - 2,940</li>
                  </ul>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                  <h4 className="font-semibold text-orange-900 mb-2">Response Times</h4>
                  <ul className="text-orange-800 text-sm space-y-1">
                    <li>Avg Investigation: 2.3 days</li>
                    <li>Avg Response: 4.5 hours</li>
                    <li>Resolution Rate: 94%</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}