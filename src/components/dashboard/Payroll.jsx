import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaSave, FaDollarSign, FaFilePdf, FaDownload } from 'react-icons/fa';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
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
        const rate = parseFloat(employeeRates[employee.id]) || 0;
        if (rate === 0) {
          calculations[employee.id] = {
            rtHours: 0,
            otHours: 0,
            npHours: 0,
            hhHours: 0,
            totalHours: 0,
            regularPay: 0,
            overtimePay: 0,
            totalPay: 0
          };
          return;
        }

        // Filter attendances for this employee
        const employeeAttendances = allAttendances.filter(
          att => att.employeeName === employee.employeeName
        );

        let rtHours = 0;
        let otHours = 0;
        let npHours = 0;
        let hhHours = 0;

        employeeAttendances.forEach(att => {
          const hours = parseFloat(att.hoursWorked) || 0;
          switch (att.attendanceType) {
            case 'RT':
              rtHours += hours;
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
        const regularPay = rtHours * rate;
        const overtimePay = otHours * (rate * 1.5); // Overtime is usually 1.5x
        const halfDayPay = hhHours * (rate * 0.5); // Half day is 0.5x
        const totalPay = regularPay + overtimePay + halfDayPay;

        calculations[employee.id] = {
          rtHours: rtHours.toFixed(2),
          otHours: otHours.toFixed(2),
          npHours: npHours.toFixed(2),
          hhHours: hhHours.toFixed(2),
          totalHours: totalHours.toFixed(2),
          regularPay: regularPay.toFixed(2),
          overtimePay: overtimePay.toFixed(2),
          halfDayPay: halfDayPay.toFixed(2),
          totalPay: totalPay.toFixed(2)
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

  const exportToPDF = async () => {
    const pdfDoc = new jsPDF();
    const currentDate = new Date().toLocaleDateString();
    const pageWidth = pdfDoc.internal.pageSize.width;
    
    // Convert logo to base64 and add to PDF
    try {
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      logoImg.src = logo;
      
      await new Promise((resolve, reject) => {
        logoImg.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = logoImg.width;
            canvas.height = logoImg.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(logoImg, 0, 0);
            const imgData = canvas.toDataURL('image/png');
            pdfDoc.addImage(imgData, 'PNG', pageWidth / 2 - 10, 10, 20, 20);
          } catch (err) {
            console.error('Error processing logo:', err);
          }
          resolve();
        };
        logoImg.onerror = reject;
        // If already loaded
        if (logoImg.complete) {
          logoImg.onload();
        }
      });
    } catch (error) {
      console.error('Error loading logo:', error);
    }
    
    // Add header text
    pdfDoc.setFontSize(20);
    pdfDoc.setTextColor(0, 0, 0);
    pdfDoc.text('SKLBinc Construction', pageWidth / 2, 35, { align: 'center' });
    
    pdfDoc.setFontSize(16);
    pdfDoc.text('Payroll Report', pageWidth / 2, 43, { align: 'center' });
    
    pdfDoc.setFontSize(10);
    pdfDoc.setTextColor(100, 100, 100);
    pdfDoc.text(`Period: ${new Date(payrollPeriod.startDate).toLocaleDateString()} - ${new Date(payrollPeriod.endDate).toLocaleDateString()}`, pageWidth / 2, 49, { align: 'center' });
    pdfDoc.text(`Generated on: ${currentDate}`, pageWidth / 2, 55, { align: 'center' });
    
    // Prepare table data
    const tableData = employees
      .filter(emp => payrollCalculations[emp.id] && parseFloat(payrollCalculations[emp.id].totalPay) > 0)
      .map(employee => {
        const calc = payrollCalculations[employee.id];
        const rate = parseFloat(employeeRates[employee.id] || 0);
        return [
          employee.employeeName,
          formatCurrency(rate),
          calc.rtHours,
          calc.otHours,
          calc.hhHours,
          calc.totalHours,
          formatCurrency(calc.regularPay),
          formatCurrency(calc.overtimePay),
          formatCurrency(calc.totalPay)
        ];
      });

    // Add table
    pdfDoc.autoTable({
      head: [['Employee Name', 'Rate/Hr', 'RT', 'OT', 'HH', 'Total Hrs', 'Regular Pay', 'OT Pay', 'Total Pay']],
      body: tableData,
      startY: 60,
      theme: 'striped',
      headStyles: {
        fillColor: [234, 179, 8], // Yellow color
        textColor: [0, 0, 0],
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 25, halign: 'right' },
        2: { cellWidth: 15, halign: 'right' },
        3: { cellWidth: 15, halign: 'right' },
        4: { cellWidth: 15, halign: 'right' },
        5: { cellWidth: 20, halign: 'right' },
        6: { cellWidth: 25, halign: 'right' },
        7: { cellWidth: 25, halign: 'right' },
        8: { cellWidth: 25, halign: 'right' }
      }
    });

    // Add summary section
    let finalY = 70;
    if (pdfDoc.lastAutoTable && pdfDoc.lastAutoTable.finalY) {
      finalY = pdfDoc.lastAutoTable.finalY + 10;
    } else {
      const rowsPerPage = 20;
      const estimatedPages = Math.ceil(tableData.length / rowsPerPage);
      finalY = 60 + (estimatedPages * 200);
    }
    
    pdfDoc.setFontSize(12);
    pdfDoc.setTextColor(0, 0, 0);
    pdfDoc.setFont('helvetica', 'bold');
    pdfDoc.text('Summary', pageWidth / 2, finalY, { align: 'center' });
    
    pdfDoc.setFontSize(10);
    pdfDoc.setFont('helvetica', 'normal');
    pdfDoc.text(`Total Employees: ${tableData.length}`, pageWidth / 2, finalY + 10, { align: 'center' });
    pdfDoc.text(`Total Payroll: ${formatCurrency(calculateTotalPayroll())}`, pageWidth / 2, finalY + 16, { align: 'center' });
    pdfDoc.setFont('helvetica', 'bold');
    pdfDoc.setTextColor(34, 197, 94); // Green color
    pdfDoc.text(`Grand Total: ${formatCurrency(calculateTotalPayroll())}`, pageWidth / 2, finalY + 24, { align: 'center' });

    // Add footer
    const pageCount = pdfDoc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdfDoc.setPage(i);
      pdfDoc.setFontSize(8);
      pdfDoc.setTextColor(150, 150, 150);
      pdfDoc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth / 2,
        pdfDoc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    // Save the PDF
    const fileName = `Payroll_Report_${payrollPeriod.startDate}_${payrollPeriod.endDate}.pdf`;
    pdfDoc.save(fileName);
  };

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
                  Rate/Hour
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
                    totalPay: 0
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
                  <td colSpan="8" className="px-6 py-3 text-right text-sm font-bold text-gray-900">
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
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>RT (Regular Time):</strong> Rate × Hours</li>
          <li>• <strong>OT (Overtime):</strong> Rate × 1.5 × Hours</li>
          <li>• <strong>HH (Half Day):</strong> Rate × 0.5 × Hours</li>
          <li>• <strong>NP (No Pay):</strong> Not included in calculation</li>
        </ul>
      </div>
    </div>
  );
};

export default Payroll;

