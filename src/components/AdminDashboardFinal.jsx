import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import Transactions from './dashboard/Transactions.jsx';
import Dashboard from './dashboard/Dashboard.jsx';
import Projects from './dashboard/Projects.jsx';
import Employees from './dashboard/Employees.jsx';
import Attendance from './dashboard/Attendance.jsx';
import Payroll from './dashboard/Payroll.jsx';
import Inventory from './dashboard/Inventory.jsx';
import Reports from './dashboard/Reports.jsx';
import UserAccount from './dashboard/UserAccount.jsx';
import DefaultSection from './dashboard/DefaultSection.jsx';
import { 
  FaChartBar, 
  FaCreditCard, 
  FaDollarSign, 
  FaHardHat, 
  FaUsers, 
  FaClock, 
  FaCalendar,
  FaHome,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaWarehouse,
  FaFileAlt,
  FaUserCircle
} from 'react-icons/fa';

const AdminDashboardFinal = ({ onLogout }) => {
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
      case 'transactions':
        return <Transactions />;
      
      case 'dashboard':
        return <Dashboard projects={projects} />;
      
      case 'projects':
        return <Projects projects={projects} />;
      
      case 'employees':
        return <Employees />;
      
      case 'attendance':
        return <Attendance />;
      
      case 'payroll':
        return <Payroll />;
      
      case 'inventory':
        return <Inventory />;
      
      case 'reports':
        return <Reports />;
      
      case 'user-account':
        return <UserAccount />;
      
      default:
        const currentSection = allMenuItems.find(item => item.id === activeSection);
        return <DefaultSection label={currentSection?.label || 'Section'} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} shadow-lg transition-all duration-300 flex flex-col`} style={{ backgroundColor: '#101924' }}>
        {/* Sidebar Header */}
        <div className="p-4 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {sidebarOpen && (
                <>
                  <img src={logo} alt="SKLBinc Logo" className="h-8 w-8 object-contain" />
                  <h2 className="text-xl font-bold text-white">SKLBinc</h2>
                </>
              )}
              {!sidebarOpen && (
                <img src={logo} alt="SKLBinc Logo" className="h-8 w-8 object-contain mx-auto" />
              )}
            </div>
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

    </div>
  );
};

export default AdminDashboardFinal;
