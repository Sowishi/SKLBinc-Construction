import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { 
  FaUsers, 
  FaDollarSign, 
  FaWarehouse, 
  FaCreditCard, 
  FaExclamationTriangle,
  FaChartLine,
  FaBox,
  FaClock
} from 'react-icons/fa';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalTransactions: 0,
    stockInCount: 0,
    stockOutCount: 0,
    totalInventoryItems: 0,
    totalInventoryValue: 0,
    lowStockItems: 0,
    activeUsers: 0,
    currentMonthPayroll: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all collections in parallel
      const [employeesSnapshot, transactionsSnapshot, inventorySnapshot, usersSnapshot, attendancesSnapshot, ratesSnapshot] = await Promise.all([
        getDocs(collection(db, 'employees')),
        getDocs(query(collection(db, 'transactions'), orderBy('dateTransaction', 'desc'))),
        getDocs(collection(db, 'inventory')),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'attendances')),
        getDocs(collection(db, 'employeeRates'))
      ]);

      // Process Employees
      const employees = employeesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const recentEmps = employees
        .sort((a, b) => new Date(b.dateHired) - new Date(a.dateHired))
        .slice(0, 5);

      // Process Transactions
      const transactions = transactionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const stockIn = transactions.filter(t => t.status === 'Stock In').length;
      const stockOut = transactions.filter(t => t.status === 'Stock Out').length;
      const recentTrans = transactions.slice(0, 5);

      // Process Inventory
      const inventory = inventorySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const totalValue = inventory.reduce((sum, item) => {
        return sum + (parseFloat(item.currentStock || 0) * parseFloat(item.pricePerUnit || 0));
      }, 0);
      const lowStock = inventory.filter(item => parseFloat(item.currentStock || 0) < 10).length;

      // Process Users
      const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const activeUsersCount = users.filter(u => u.status === 'Active').length;

      // Calculate Current Month Payroll
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      
      const attendances = attendancesSnapshot.docs.map(doc => doc.data());
      const rates = {};
      ratesSnapshot.docs.forEach(doc => {
        rates[doc.data().employeeId] = doc.data().rate;
      });

      const monthlyAttendances = attendances.filter(att => {
        const attDate = new Date(att.attendanceDate);
        return attDate >= startOfMonth && attDate <= endOfMonth;
      });

      // Helper function to calculate hourly rate from daily rate
      const calculateHourlyRate = (dailyRate) => {
        return dailyRate / 8;
      };

      // Helper function to calculate overtime hourly rate (default to regular day)
      const calculateOTHourlyRate = (hourlyRate) => {
        return hourlyRate * 1.25; // Regular day OT multiplier
      };

      let totalPayroll = 0;
      employees.forEach(emp => {
        const dailyRate = parseFloat(rates[emp.id]) || 0;
        if (dailyRate === 0) return;

        // Calculate hourly rate
        const hourlyRate = calculateHourlyRate(dailyRate);

        const empAttendances = monthlyAttendances.filter(att => att.employeeName === emp.employeeName);
        let rtHours = 0;
        let otHours = 0;
        let hhHours = 0;

        empAttendances.forEach(att => {
          const hours = parseFloat(att.hoursWorked) || 0;
          if (att.attendanceType === 'RT') rtHours += hours;
          else if (att.attendanceType === 'OT') otHours += hours;
          else if (att.attendanceType === 'HH') hhHours += hours;
        });

        // Calculate regular pay (daily rate for full days, hourly for partial)
        const fullDays = Math.floor(rtHours / 8);
        const partialHours = rtHours % 8;
        const regularPay = (fullDays * dailyRate) + (partialHours * hourlyRate);

        // Calculate overtime pay
        const otHourlyRate = calculateOTHourlyRate(hourlyRate);
        const overtimePay = otHours * otHourlyRate;

        // Calculate half day pay
        const halfDayPay = hhHours * hourlyRate * 0.5;

        totalPayroll += regularPay + overtimePay + halfDayPay;
      });

      setStats({
        totalEmployees: employees.length,
        totalTransactions: transactions.length,
        stockInCount: stockIn,
        stockOutCount: stockOut,
        totalInventoryItems: inventory.length,
        totalInventoryValue: totalValue,
        lowStockItems: lowStock,
        activeUsers: activeUsersCount,
        currentMonthPayroll: totalPayroll
      });

      setRecentTransactions(recentTrans);
      setRecentEmployees(recentEmps);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount) || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <FaUsers className="text-2xl text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalEmployees}</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <FaCreditCard className="text-2xl text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTransactions}</p>
              <p className="text-xs text-gray-500 mt-1">
                In: {stats.stockInCount} | Out: {stats.stockOutCount}
              </p>
            </div>
          </div>
        </div>

        {user?.role !== 'Warehouse In Charge' && (
          <div className="bg-white shadow-lg rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <FaWarehouse className="text-2xl text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Inventory Value</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalInventoryValue)}</p>
                <p className="text-xs text-gray-500 mt-1">{stats.totalInventoryItems} items</p>
              </div>
            </div>
          </div>
        )}

        {user?.role !== 'Warehouse In Charge' && (
          <div className="bg-white shadow-lg rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <FaDollarSign className="text-2xl text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Monthly Payroll</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.currentMonthPayroll)}</p>
                <p className="text-xs text-gray-500 mt-1">Current month</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-full">
              <FaExclamationTriangle className="text-2xl text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-red-600">{stats.lowStockItems}</p>
              <p className="text-xs text-gray-500 mt-1">Needs attention</p>
            </div>
          </div>
        </div>

        {user?.role !== 'Warehouse In Charge' && (
          <div className="bg-white shadow-lg rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-indigo-100 rounded-full">
                <FaUsers className="text-2xl text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeUsers}</p>
                <p className="text-xs text-gray-500 mt-1">System users</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <FaChartLine className="text-2xl text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Stock In</p>
              <p className="text-2xl font-bold text-green-600">{stats.stockInCount}</p>
              <p className="text-xs text-gray-500 mt-1">Total stock in</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-full">
              <FaBox className="text-2xl text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Stock Out</p>
              <p className="text-2xl font-bold text-orange-600">{stats.stockOutCount}</p>
              <p className="text-xs text-gray-500 mt-1">Total stock out</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaCreditCard className="mr-2 text-blue-600" />
              Recent Transactions
            </h3>
          </div>
          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No transactions yet</p>
            ) : (
              recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{transaction.materials}</p>
                    <p className="text-sm text-gray-600">
                      {transaction.quantity} {transaction.unit} • {new Date(transaction.dateTransaction).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    transaction.status === 'Stock In' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {transaction.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Employees */}
        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaUsers className="mr-2 text-green-600" />
              Recent Employees
            </h3>
          </div>
          <div className="space-y-3">
            {recentEmployees.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No employees yet</p>
            ) : (
              recentEmployees.map((employee) => (
                <div key={employee.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{employee.employeeName}</p>
                    <p className="text-sm text-gray-600">
                      {employee.department} • Hired: {new Date(employee.dateHired).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    {employee.department}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Transactions</p>
              <p className="text-3xl font-bold mt-2">{stats.totalTransactions}</p>
            </div>
            <FaCreditCard className="text-4xl text-blue-200 opacity-50" />
          </div>
        </div>

        {user?.role !== 'Warehouse In Charge' && (
          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Inventory Value</p>
                <p className="text-2xl font-bold mt-2">{formatCurrency(stats.totalInventoryValue)}</p>
              </div>
              <FaWarehouse className="text-4xl text-green-200 opacity-50" />
            </div>
          </div>
        )}

        {user?.role !== 'Warehouse In Charge' && (
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Monthly Payroll</p>
                <p className="text-2xl font-bold mt-2">{formatCurrency(stats.currentMonthPayroll)}</p>
              </div>
              <FaDollarSign className="text-4xl text-purple-200 opacity-50" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

