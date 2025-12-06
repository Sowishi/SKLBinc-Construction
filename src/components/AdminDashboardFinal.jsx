import React, { useState, useEffect } from 'react'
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

const AdminDashboardFinal = ({ onLogout, user }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showGreetingModal, setShowGreetingModal] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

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


  // Filter menu sections based on user role
  const getMenuSections = () => {
    // Warehouse In Charge: Only Dashboard, Transactions, Inventory, Reports
    if (user?.role === 'Warehouse In Charge') {
      return [
        {
          title: 'Menu',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: FaChartBar },
            { id: 'transactions', label: 'In/Out Transactions', icon: FaCreditCard }
          ]
        },
        {
          title: 'Inventory Management',
          items: [
            { id: 'inventory', label: 'Manage Inventory', icon: FaWarehouse },
            { id: 'reports', label: 'Generate Reports', icon: FaFileAlt }
          ]
        }
      ];
    }

    // Admin: Dashboard + Management + Inventory (no Transactions, no Users)
    if (user?.role === 'Admin') {
      return [
        {
          title: 'Menu',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: FaChartBar }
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
        }
      ];
    }

    // Super Admin: All sections
    const baseSections = [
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
      }
    ];

    // Only show Manage Users section for Super Admin
    baseSections.push({
      title: 'Manage Users',
      items: [
        { id: 'user-account', label: 'User Account', icon: FaUserCircle }
      ]
    });

    return baseSections;
  };

  const menuSections = getMenuSections();

  // Flattened menu items for finding active section
  const allMenuItems = menuSections.flatMap(section => section.items);
  
  // Ensure users start at dashboard if they're on a restricted section
  useEffect(() => {
    if (!user) return;
    
    const restrictedSectionsForAdmin = ['transactions', 'user-account'];
    const restrictedSectionsForWarehouse = ['payroll', 'employees', 'attendance', 'user-account'];
    
    if (user.role === 'Admin' && restrictedSectionsForAdmin.includes(activeSection)) {
      setActiveSection('dashboard');
    }
    
    if (user.role === 'Warehouse In Charge' && restrictedSectionsForWarehouse.includes(activeSection)) {
      setActiveSection('dashboard');
    }
  }, [user, activeSection]);

  // Render content based on active section
  const renderContent = () => {
    // Check role-based access restrictions
    const restrictedSectionsForAdmin = ['transactions', 'user-account'];
    const restrictedSectionsForWarehouse = ['payroll', 'employees', 'attendance', 'user-account'];
    
    if (user?.role === 'Admin' && restrictedSectionsForAdmin.includes(activeSection)) {
      setActiveSection('dashboard');
      return <Dashboard projects={projects} />;
    }
    
    if (user?.role === 'Warehouse In Charge' && restrictedSectionsForWarehouse.includes(activeSection)) {
      setActiveSection('dashboard');
      return <Dashboard projects={projects} />;
    }

    switch (activeSection) {
      case 'transactions':
        // Super Admin and Warehouse In Charge can access
        if (user?.role !== 'Super Admin' && user?.role !== 'Warehouse In Charge') {
          return <Dashboard projects={projects} />;
        }
        return <Transactions />;
      
      case 'dashboard':
        return <Dashboard projects={projects} />;
      
      case 'projects':
        return <Projects projects={projects} />;
      
      case 'employees':
        // Only Super Admin and Admin can access
        if (user?.role !== 'Super Admin' && user?.role !== 'Admin') {
          return <Dashboard projects={projects} />;
        }
        return <Employees />;
      
      case 'attendance':
        // Only Super Admin and Admin can access
        if (user?.role !== 'Super Admin' && user?.role !== 'Admin') {
          return <Dashboard projects={projects} />;
        }
        return <Attendance />;
      
      case 'payroll':
        // Only Super Admin and Admin can access
        if (user?.role !== 'Super Admin' && user?.role !== 'Admin') {
          return <Dashboard projects={projects} />;
        }
        return <Payroll />;
      
      case 'inventory':
        return <Inventory />;
      
      case 'reports':
        return <Reports />;
      
      case 'user-account':
        // Only Super Admin can access
        if (user?.role !== 'Super Admin') {
          return <Dashboard projects={projects} />;
        }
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
              onClick={() => setShowLogoutModal(true)}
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
              <div className="text-right">
                <div className="text-sm text-white/90 font-medium">
                  Welcome back, {user?.fullName || user?.username || 'User'}
                </div>
                <div className="text-xs text-white/80">
                  {user?.role || 'Admin'}
                </div>
              </div>
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {(user?.fullName || user?.username || 'A').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </div>
      </div>

      {/* Greeting Modal */}
      {showGreetingModal && user && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all">
            <div className="p-6">
              <div className="flex justify-center mb-4">
                <img src={logo} alt="SKLBinc Logo" className="h-16 w-16 object-contain" />
              </div>
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Welcome back, {user.fullName || user.username}!
                </h2>
                <p className="text-gray-600 mb-4">
                  You are logged in as <span className="font-semibold text-blue-600">{user.role}</span>
                </p>
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <span>✉️</span>
                  <span>{user.email}</span>
                </div>
              </div>
              <button
                onClick={() => setShowGreetingModal(false)}
                className="w-full bg-yellow-600 text-white py-3 px-4 rounded-lg hover:bg-yellow-700 transition-colors font-medium"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all">
            <div className="p-6">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <FaSignOutAlt className="text-3xl text-red-600" />
                </div>
              </div>
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Confirm Logout
                </h2>
                <p className="text-gray-600">
                  Are you sure you want to log out?
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowLogoutModal(false);
                    onLogout();
                  }}
                  className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Logout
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
