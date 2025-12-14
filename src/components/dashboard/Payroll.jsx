import React, { useState, useEffect, useRef } from 'react';
import { collection, getDocs, query, where, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaSave, FaDollarSign, FaFilePdf, FaDownload } from 'react-icons/fa';
import { usePDF } from 'react-to-pdf';
import logo from '../../assets/logo.png';

const Payroll = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [payrollPeriod, setPayrollPeriod] = useState({
    startDate: new Date(new Date().setDate(1)).toISOString().split('T')[0], // First day of current month
    endDate: new Date().toISOString().split('T')[0] // Today
  });
  const [employeeRates, setEmployeeRates] = useState({});
  const [payrollCalculations, setPayrollCalculations] = useState({});
  const [loading, setLoading] = useState(false);
  const { toPDF, targetRef } = usePDF({
    filename: `Payroll_Report_${payrollPeriod.startDate}_${payrollPeriod.endDate}.pdf`,
    page: {
      margin: 20,
      format: 'a4',
      orientation: 'landscape'
    }
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && payrollPeriod.startDate && payrollPeriod.endDate) {
      calculatePayroll();
    }
  }, [employees, payrollPeriod, employeeRates]);

  const fetchEmployees = async () => {
    try {
      const employeesRef = collection(db, 'employees');
      const querySnapshot = await getDocs(employeesRef);
      const employeesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(employeesData.sort((a, b) => a.employeeName.localeCompare(b.employeeName)));
      
      // Load existing rates
      loadEmployeeRates(employeesData);
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('Error fetching employees. Please try again.');
    }
  };

  const loadEmployeeRates = async (employeesData) => {
    try {
      const ratesRef = collection(db, 'employeeRates');
      const querySnapshot = await getDocs(ratesRef);
      const ratesData = {};
      
      querySnapshot.docs.forEach(doc => {
        ratesData[doc.data().employeeId] = doc.data().rate;
      });

      const initialRates = {};
      employeesData.forEach(emp => {
        initialRates[emp.id] = ratesData[emp.id]?.toString() || '';
      });
      setEmployeeRates(initialRates);
    } catch (error) {
      console.error('Error loading rates:', error);
    }
  };

  // Helper function to calculate hourly rate from daily rate
  const calculateHourlyRate = (dailyRate) => {
    return dailyRate / 8;
  };

  // Helper function to calculate overtime hourly rate based on day type
  const calculateOTHourlyRate = (hourlyRate, dayType = 'regular') => {
    switch (dayType.toLowerCase()) {
      case 'regular':
        return hourlyRate * 1.25;
      case 'rest':
      case 'special':
        return hourlyRate * 1.69;
      case 'holiday':
        return hourlyRate * 2.60;
      default:
        return hourlyRate * 1.25; // Default to regular day OT
    }
  };

  // Helper function to calculate night differential
  const calculateNightDifferential = (hourlyRate, nightHours) => {
    // NSD is 10% of hourly rate for each night hour
    return (hourlyRate * 0.10) * nightHours;
  };

  const calculatePayroll = async () => {
    try {
      setLoading(true);
      const calculations = {};

      // Fetch all attendance records for the payroll period
      const attendancesRef = collection(db, 'attendances');
      const startDate = new Date(payrollPeriod.startDate);
      const endDate = new Date(payrollPeriod.endDate);
      endDate.setHours(23, 59, 59, 999);

      const allAttendances = [];
      const querySnapshot = await getDocs(attendancesRef);
      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        const attendanceDate = new Date(data.attendanceDate);
        if (attendanceDate >= startDate && attendanceDate <= endDate) {
          allAttendances.push(data);
        }
      });

      // Calculate payroll for each employee
      employees.forEach(employee => {
        const dailyRate = parseFloat(employeeRates[employee.id]) || 0;
        if (dailyRate === 0) {
          calculations[employee.id] = {
            rtHours: 0,
            otHours: 0,
            npHours: 0,
            hhHours: 0,
            totalHours: 0,
            regularPay: 0,
            overtimePay: 0,
            nightDifferential: 0,
            halfDayPay: 0,
            totalPay: 0,
            hourlyRate: 0
          };
          return;
        }

        // Step 1: Calculate hourly rate from daily rate
        const hourlyRate = calculateHourlyRate(dailyRate);

        // Filter attendances for this employee
        const employeeAttendances = allAttendances.filter(
          att => att.employeeName === employee.employeeName
        );

        let rtHours = 0;
        let otHours = 0;
        let npHours = 0;
        let hhHours = 0;
        let nightHours = 0; // Track night hours for NSD calculation

        employeeAttendances.forEach(att => {
          const hours = parseFloat(att.hoursWorked) || 0;
          switch (att.attendanceType) {
            case 'RT':
              rtHours += hours;
              // Check if night shift (assuming night hours are tracked separately or in remarks)
              // For now, we'll need to add night shift tracking later
              break;
            case 'OT':
              otHours += hours;
              break;
            case 'NP':
              npHours += hours;
              break;
            case 'HH':
              hhHours += hours;
              break;
          }
        });

        const totalHours = rtHours + otHours + hhHours;

        // Step 2: Calculate regular pay (daily rate for full 8-hour days, hourly for partial)
        // For RT hours, calculate based on daily rate
        const fullDays = Math.floor(rtHours / 8);
        const partialHours = rtHours % 8;
        const regularPay = (fullDays * dailyRate) + (partialHours * hourlyRate);

        // Step 3: Calculate overtime pay
        // Get day type from attendance (default to 'regular' if not specified)
        // For now, we'll use regular day OT multiplier (1.25) for all OT hours
        // TODO: Add day type tracking to attendance records to support rest day, special holiday, and regular holiday OT
        const otHourlyRate = calculateOTHourlyRate(hourlyRate, 'regular');
        const overtimePay = otHours * otHourlyRate;

        // Step 4: Calculate night differential (10% of hourly rate for night hours)
        const nightDifferential = calculateNightDifferential(hourlyRate, nightHours);

        // Step 5: Calculate half day pay
        const halfDayPay = hhHours * hourlyRate * 0.5;

        // Step 6: Calculate total daily wage
        const totalPay = regularPay + overtimePay + nightDifferential + halfDayPay;

        calculations[employee.id] = {
          rtHours: rtHours.toFixed(2),
          otHours: otHours.toFixed(2),
          npHours: npHours.toFixed(2),
          hhHours: hhHours.toFixed(2),
          totalHours: totalHours.toFixed(2),
          regularPay: regularPay.toFixed(2),
          overtimePay: overtimePay.toFixed(2),
          nightDifferential: nightDifferential.toFixed(2),
          halfDayPay: halfDayPay.toFixed(2),
          totalPay: totalPay.toFixed(2),
          hourlyRate: hourlyRate.toFixed(2)
        };
      });

      setPayrollCalculations(calculations);
    } catch (error) {
      console.error('Error calculating payroll:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRateChange = async (employeeId, value) => {
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '');
    setEmployeeRates(prev => ({
      ...prev,
      [employeeId]: numericValue
    }));

    // Auto-save rate
    try {
      const rateData = {
        employeeId: employeeId,
        rate: parseFloat(numericValue) || 0,
        updatedAt: new Date().toISOString()
      };

      // Check if rate exists
      const ratesRef = collection(db, 'employeeRates');
      const q = query(ratesRef, where('employeeId', '==', employeeId));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        await updateDoc(doc(db, 'employeeRates', querySnapshot.docs[0].id), rateData);
      } else {
        await addDoc(collection(db, 'employeeRates'), rateData);
      }
    } catch (error) {
      console.error('Error saving rate:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount) || 0);
  };

  const calculateTotalPayroll = () => {
    return Object.values(payrollCalculations).reduce((sum, calc) => {
      return sum + parseFloat(calc.totalPay || 0);
    }, 0).toFixed(2);
  };

  const exportToPDF = () => {
    toPDF();
  };

  const payrollDataForPDF = employees
    .filter(emp => payrollCalculations[emp.id] && parseFloat(payrollCalculations[emp.id].totalPay) > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              Manage Payroll
            </h2>
            <p className="text-sm text-gray-600 mt-1">Calculate employee payroll based on attendance</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(calculateTotalPayroll())}
              </div>
              <p className="text-sm text-gray-500">Total Payroll</p>
            </div>
            <button
              onClick={exportToPDF}
              disabled={loading || employees.length === 0 || Object.keys(payrollCalculations).length === 0}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaDownload className="text-sm" />
              <span>Export to PDF</span>
            </button>
          </div>
        </div>

        {/* PDF Content (Hidden but used for PDF generation) */}
        <div ref={targetRef} style={{ position: 'absolute', left: '-9999px', top: 0, width: '297mm' }}>
          <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            {/* Header with Logo */}
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <img src={logo} alt="SKLBinc Logo" style={{ height: '60px', marginBottom: '10px' }} />
              <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0', color: '#000' }}>
                SKLBinc Construction
              </h1>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '10px 0', color: '#000' }}>
                Payroll Report
              </h2>
              <p style={{ fontSize: '12px', color: '#666', margin: '5px 0' }}>
                Period: {new Date(payrollPeriod.startDate).toLocaleDateString()} - {new Date(payrollPeriod.endDate).toLocaleDateString()}
              </p>
              <p style={{ fontSize: '12px', color: '#666', margin: '5px 0' }}>
                Generated on: {new Date().toLocaleDateString()}
              </p>
            </div>

            {/* Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '10px' }}>
              <thead>
                <tr style={{ backgroundColor: '#fbbf24', color: '#000' }}>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left', fontWeight: 'bold' }}>Employee Name</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Daily Rate</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Hourly Rate</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>RT</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>OT</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>HH</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Total Hrs</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Regular Pay</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>OT Pay</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>NSD</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Total Pay</th>
                </tr>
              </thead>
              <tbody>
                {payrollDataForPDF.map((employee, index) => {
                  const calc = payrollCalculations[employee.id];
                  const rate = parseFloat(employeeRates[employee.id] || 0);
                  return (
                    <tr key={employee.id} style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#f9fafb' }}>
                      <td style={{ padding: '6px', border: '1px solid #ddd' }}>{employee.employeeName}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{formatCurrency(rate)}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{formatCurrency(parseFloat(calc.hourlyRate || 0))}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{calc.rtHours}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{calc.otHours}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{calc.hhHours}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{calc.totalHours}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{formatCurrency(calc.regularPay)}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{formatCurrency(calc.overtimePay)}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>{formatCurrency(calc.nightDifferential || 0)}</td>
                      <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold', color: '#059669' }}>{formatCurrency(calc.totalPay)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: '#e5e7eb', fontWeight: 'bold' }}>
                  <td colSpan="10" style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right' }}>Grand Total:</td>
                  <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', color: '#059669' }}>{formatCurrency(calculateTotalPayroll())}</td>
                </tr>
              </tfoot>
            </table>

            {/* Summary */}
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#059669' }}>Summary</h3>
              <div style={{ fontSize: '12px' }}>
                <div><strong>Total Employees:</strong> {payrollDataForPDF.length}</div>
                <div><strong>Total Payroll:</strong> {formatCurrency(calculateTotalPayroll())}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Payroll Period Selection */}
        <div className="flex items-center space-x-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">
              Payroll Period:
            </label>
            <input
              type="date"
              value={payrollPeriod.startDate}
              onChange={(e) => setPayrollPeriod(prev => ({ ...prev, startDate: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            <span className="mx-2 text-gray-500">to</span>
            <input
              type="date"
              value={payrollPeriod.endDate}
              onChange={(e) => setPayrollPeriod(prev => ({ ...prev, endDate: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee Name
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Daily Rate<br /><span className="text-xs font-normal">(8 hours)</span>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hourly Rate
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-green-50">
                  RT Hours
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50">
                  OT Hours
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-yellow-50">
                  HH Hours
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Hours
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Regular Pay
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Overtime Pay
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-purple-50">
                  Night Diff (NSD)
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-green-100">
                  Total Pay
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                    Calculating payroll...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                    No employees found. Please add employees first.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => {
                  const calculation = payrollCalculations[employee.id] || {
                    rtHours: 0,
                    otHours: 0,
                    hhHours: 0,
                    totalHours: 0,
                    regularPay: 0,
                    overtimePay: 0,
                    nightDifferential: 0,
                    totalPay: 0,
                    hourlyRate: 0
                  };

                  return (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {employee.employeeName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <input
                          type="text"
                          value={employeeRates[employee.id] || ''}
                          onChange={(e) => handleRateChange(employee.id, e.target.value)}
                          placeholder="0.00"
                          className="w-24 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-600">
                        {calculation.hourlyRate ? formatCurrency(parseFloat(calculation.hourlyRate)) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 bg-green-50">
                        {calculation.rtHours}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 bg-blue-50">
                        {calculation.otHours}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 bg-yellow-50">
                        {calculation.hhHours}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                        {calculation.totalHours}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                        {formatCurrency(calculation.regularPay)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                        {formatCurrency(calculation.overtimePay)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 bg-purple-50">
                        {formatCurrency(calculation.nightDifferential)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-bold text-green-700 bg-green-50">
                        {formatCurrency(calculation.totalPay)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {employees.length > 0 && Object.keys(payrollCalculations).length > 0 && (
              <tfoot className="bg-gray-100">
                <tr>
                  <td colSpan="9" className="px-6 py-3 text-right text-sm font-bold text-gray-900">
                    Grand Total:
                  </td>
                  <td className="px-6 py-3 text-center text-sm font-bold text-green-700">
                    {formatCurrency(calculateTotalPayroll())}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Payroll Calculation Rules:</h3>
        <div className="text-sm text-blue-800 space-y-2">
          <div>
            <strong>Step 1: Calculate Hourly Rate</strong>
            <p className="ml-4 text-xs">Hourly Rate = Daily Rate ÷ 8 hours</p>
            <p className="ml-4 text-xs">Example: ₱800 ÷ 8 = ₱100/hour</p>
          </div>
          <div>
            <strong>Step 2: Calculate Overtime Hourly Rate</strong>
            <ul className="ml-4 text-xs space-y-1">
              <li>• <strong>Regular Day OT:</strong> Hourly Rate × 1.25</li>
              <li>• <strong>Rest Day / Special Holiday OT:</strong> Hourly Rate × 1.69</li>
              <li>• <strong>Regular Holiday OT:</strong> Hourly Rate × 2.60</li>
            </ul>
          </div>
          <div>
            <strong>Step 3: Calculate Total Overtime Pay</strong>
            <p className="ml-4 text-xs">Overtime Pay = OT Hourly Rate × OT Hours</p>
          </div>
          <div>
            <strong>Step 4: Calculate Regular Pay</strong>
            <p className="ml-4 text-xs">Regular Pay = (Full Days × Daily Rate) + (Partial Hours × Hourly Rate)</p>
          </div>
          <div>
            <strong>Step 5: Night Differential (NSD)</strong>
            <p className="ml-4 text-xs">NSD = (Hourly Rate × 10%) × Night Hours</p>
            <p className="ml-4 text-xs">Example: ₱100 × 10% = ₱10/hour for night hours</p>
          </div>
          <div>
            <strong>Step 6: Total Daily Wage</strong>
            <p className="ml-4 text-xs">Total Pay = Regular Pay + Overtime Pay + Night Differential + Half Day Pay</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payroll;

