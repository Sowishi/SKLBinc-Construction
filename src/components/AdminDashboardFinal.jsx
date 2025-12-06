import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import { 
  FaChartBar, 
  FaCreditCard, 
  FaDollarSign, 
  FaHardHat, 
  FaUsers, 
  FaMobileAlt, 
  FaClock, 
  FaCalendar,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaEye,
  FaEdit,
  FaTrash,
  FaHome,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaWarehouse,
  FaFileAlt,
  FaUserCircle
} from 'react-icons/fa';

const AdminDashboardFinal = ({ onLogout }) => {
  const [showAddProject, setShowAddProject] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Sample data for construction projects
  const [projects] = useState([
    {
      id: 1,
      name: "Downtown Office Complex",
      status: "In Progress",
      progress: 65,
      budget: 2500000,
      spent: 1625000,
      startDate: "2024-01-15",
      endDate: "2024-08-30",
      manager: "John Smith",
      location: "123 Main St, Downtown",
      priority: "High"
    },
    {
      id: 2,
      name: "Residential Tower A",
      status: "Planning",
      progress: 15,
      budget: 1800000,
      spent: 270000,
      startDate: "2024-03-01",
      endDate: "2024-12-15",
      manager: "Sarah Johnson",
      location: "456 Oak Ave, Midtown",
      priority: "Medium"
    },
    {
      id: 3,
      name: "Shopping Mall Renovation",
      status: "Completed",
      progress: 100,
      budget: 1200000,
      spent: 1180000,
      startDate: "2023-09-01",
      endDate: "2024-02-28",
      manager: "Mike Davis",
      location: "789 Commerce Blvd, Uptown",
      priority: "Low"
    },
    {
      id: 4,
      name: "Industrial Warehouse",
      status: "On Hold",
      progress: 30,
      budget: 3200000,
      spent: 960000,
      startDate: "2023-11-01",
      endDate: "2024-10-31",
      manager: "Lisa Wilson",
      location: "321 Industrial Park, Suburbs",
      priority: "High"
    }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Planning': return 'bg-yellow-100 text-yellow-800';
      case 'On Hold': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const totalBudget = projects.reduce((sum, project) => sum + project.budget, 0);
  const totalSpent = projects.reduce((sum, project) => sum + project.spent, 0);
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  const completedProjects = projects.filter(p => p.status === 'Completed').length;

  // Sidebar menu structure with sections
  const menuSections = [
    {
      title: 'Menu',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: FaChartBar },
        { id: 'transactions', label: 'In/Out Transactions', icon: FaCreditCard }
      ]
    },
    {
      title: 'Management',
      items: [
        { id: 'payroll', label: 'Manage Payroll', icon: FaDollarSign },
        { id: 'employees', label: 'Manage Employee', icon: FaUsers },
        { id: 'attendance', label: 'Manage Attendance', icon: FaClock },
        { id: 'holidays', label: 'Manage Holidays', icon: FaCalendar }
      ]
    },
    {
      title: 'Inventory Management',
      items: [
        { id: 'inventory', label: 'Manage Inventory', icon: FaWarehouse },
        { id: 'reports', label: 'Generate Reports', icon: FaFileAlt }
      ]
    },
    {
      title: 'Manage Users',
      items: [
        { id: 'user-account', label: 'User Account', icon: FaUserCircle }
      ]
    }
  ];

  // Flattened menu items for finding active section
  const allMenuItems = menuSections.flatMap(section => section.items);

  // Render content based on active section
  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white shadow-lg rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <FaCalendarAlt className="text-2xl text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Projects</p>
                    <p className="text-2xl font-bold text-gray-900">{activeProjects}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow-lg rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-full">
                    <FaUsers className="text-2xl text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">{completedProjects}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow-lg rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <FaDollarSign className="text-2xl text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Budget</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalBudget)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow-lg rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-red-100 rounded-full">
                    <FaExclamationTriangle className="text-2xl text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Spent</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalSpent)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Projects */}
            <div className="bg-white shadow-lg rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Projects</h3>
              <div className="space-y-3">
                {projects.slice(0, 3).map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{project.name}</p>
                      <p className="text-sm text-gray-600">{project.manager}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'projects':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Manage Projects</h2>
              <button
                onClick={() => setShowAddProject(true)}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
              >
                + Add Project
              </button>
            </div>

            <div className="bg-white shadow-lg rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Budget
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Manager
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {projects.map((project) => (
                      <tr key={project.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {project.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(project.status)}`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                              <div 
                                className="bg-yellow-600 h-2.5 rounded-full" 
                                style={{ width: `${project.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{project.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{formatCurrency(project.budget)}</div>
                            <div className="text-sm text-gray-500">Spent: {formatCurrency(project.spent)}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {project.manager}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(project.priority)}`}>
                            {project.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">
                              <FaEye className="text-lg" />
                            </button>
                            <button className="text-yellow-600 hover:text-yellow-900">
                              <FaEdit className="text-lg" />
                            </button>
                            <button className="text-red-600 hover:text-red-900">
                              <FaTrash className="text-lg" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="bg-white shadow-lg rounded-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <FaHardHat className="text-6xl text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              {allMenuItems.find(item => item.id === activeSection)?.label}
            </h3>
            <p className="text-gray-600">This section is under development. Coming soon!</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} shadow-lg transition-all duration-300 flex flex-col`} style={{ backgroundColor: '#101924' }}>
        {/* Sidebar Header */}
        <div className="p-4 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center space-x-2">
                <FaHardHat className="text-2xl text-white" />
                <h2 className="text-xl font-bold text-white">SKLBinc</h2>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-white hover:text-yellow-200 transition-colors"
            >
              {sidebarOpen ? <FaChevronLeft className="text-lg" /> : <FaChevronRight className="text-lg" />}
            </button>
          </div>
        </div>

        {/* Sidebar Menu */}
        <nav className="flex-1 p-4 space-y-4 overflow-y-auto">
          {menuSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="space-y-2">
              {sidebarOpen && (
                <div className="px-4 py-2">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {section.title}
                  </h3>
                </div>
              )}
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeSection === item.id
                      ? 'text-white shadow-md'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                  style={activeSection === item.id ? { backgroundColor: 'rgba(255, 255, 255, 0.15)' } : {}}
                  title={!sidebarOpen ? item.label : ''}
                >
                  {React.createElement(item.icon, { className: "text-xl flex-shrink-0" })}
                  {sidebarOpen && (
                    <span className="font-medium">{item.label}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="space-y-2">
            <Link to="/">
              <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-300 hover:text-white rounded-lg transition-all duration-200 hover:bg-white/10">
                <FaHome className="text-xl" />
                {sidebarOpen && <span className="font-medium">Back to Landing</span>}
              </button>
            </Link>
            <button
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-red-300 hover:bg-red-600 hover:text-white rounded-lg transition-all duration-200"
            >
              <FaSignOutAlt className="text-xl" />
              {sidebarOpen && <span className="font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <div className="bg-yellow-400 shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">
              {allMenuItems.find(item => item.id === activeSection)?.label}
            </h1>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-white/90">
                Welcome back, Admin
              </div>
              <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-white font-semibold">
                A
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </div>
      </div>

      {/* Add Project Modal */}
      {showAddProject && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Project</h3>
              <div className="space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="Project Name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    placeholder="Budget"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Project Manager"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Location"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500">
                    <option value="">Select Priority</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <textarea
                    placeholder="Project Description"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setShowAddProject(false)}
                  className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700 transition-colors"
                >
                  Add Project
                </button>
                <button
                  onClick={() => setShowAddProject(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardFinal;
