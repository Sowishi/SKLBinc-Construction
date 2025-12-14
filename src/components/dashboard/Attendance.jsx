import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaEdit, FaTrash, FaSave, FaFileExcel, FaDownload } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const Attendance = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const fileInputRef = useRef(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [employeeRates, setEmployeeRates] = useState({});

  useEffect(() => {
    fetchEmployees();
    fetchEmployeeRates();
    // Update clock every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selectedDate && employees.length > 0) {
      fetchAttendanceForDate();
    }
  }, [selectedDate, employees]);

  const fetchEmployees = async () => {
    try {
      const employeesRef = collection(db, 'employees');
      const querySnapshot = await getDocs(employeesRef);
      const employeesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(employeesData.sort((a, b) => a.employeeName.localeCompare(b.employeeName)));
      
      // Initialize attendance data structure
      const initialData = {};
      employeesData.forEach(emp => {
        initialData[emp.id] = {
          rt: '',
          ot: '',
          np: '',
          hh: ''
        };
      });
      setAttendanceData(initialData);
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('Error fetching employees. Please try again.');
    }
  };

  const fetchEmployeeRates = async () => {
    try {
      const ratesRef = collection(db, 'employeeRates');
      const querySnapshot = await getDocs(ratesRef);
      const ratesData = {};
      
      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        // If rateType is 'hourly', use it directly. Otherwise, calculate from daily rate
        if (data.rateType === 'hourly') {
          ratesData[data.employeeId] = data.rate;
        } else {
          // Legacy: if stored as daily rate, calculate hourly
          ratesData[data.employeeId] = data.rate / 8;
        }
      });
      
      setEmployeeRates(ratesData);
    } catch (error) {
      console.error('Error fetching employee rates:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount) || 0);
  };

  const handleHourlyRateChange = async (employeeId, value) => {
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '');
    
    // Update local state
    setEmployeeRates(prev => ({
      ...prev,
      [employeeId]: numericValue
    }));

    // Save to employeeRates collection
    try {
      const hourlyRate = parseFloat(numericValue) || 0;
      if (hourlyRate === 0 && numericValue === '') {
        // Don't save empty values
        return;
      }

      const rateData = {
        employeeId: employeeId,
        rate: hourlyRate, // Store as hourly rate
        rateType: 'hourly', // Mark as hourly rate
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
      console.error('Error saving hourly rate:', error);
    }
  };

  const fetchAttendanceForDate = async () => {
    try {
      setLoading(true);
      const attendancesRef = collection(db, 'attendances');
      const q = query(attendancesRef, where('attendanceDate', '==', selectedDate));
      const querySnapshot = await getDocs(q);
      
      const existingData = {};
      employees.forEach(emp => {
        existingData[emp.id] = {
          rt: '',
          ot: '',
          np: '',
          hh: '',
          attendanceId: null
        };
      });

      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        const emp = employees.find(e => e.employeeName === data.employeeName);
        if (emp) {
          const type = data.attendanceType.toLowerCase();
          if (existingData[emp.id]) {
            existingData[emp.id][type] = data.hoursWorked ? data.hoursWorked.toString() : '';
            existingData[emp.id].attendanceId = doc.id;
          }
        }
      });

      setAttendanceData(existingData);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (employeeId, type, value) => {
    // Allow only numbers and decimal point
    // Remove all non-numeric characters except decimal point
    let numericValue = value.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const parts = numericValue.split('.');
    if (parts.length > 2) {
      numericValue = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit to 2 decimal places
    if (parts.length === 2 && parts[1].length > 2) {
      numericValue = parts[0] + '.' + parts[1].substring(0, 2);
    }
    
    setAttendanceData(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [type]: numericValue
      }
    }));
  };

  const handleSaveAttendance = async (employeeId, type) => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return;

    const value = attendanceData[employeeId]?.[type];
    
    // If value is empty, skip saving
    if (!value || value.trim() === '') {
      return;
    }

    try {
      const attendanceRecord = {
        employeeName: employee.employeeName,
        attendanceDate: selectedDate,
        attendanceType: type.toUpperCase(),
        hoursWorked: parseFloat(value) || 0,
        remarks: ''
      };

      // Check if record already exists for this employee, date, and type
      const attendancesRef = collection(db, 'attendances');
      const q = query(
        attendancesRef,
        where('employeeName', '==', employee.employeeName),
        where('attendanceDate', '==', selectedDate),
        where('attendanceType', '==', type.toUpperCase())
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Update existing record
        const docId = querySnapshot.docs[0].id;
        await updateDoc(doc(db, 'attendances', docId), attendanceRecord);
      } else {
        // Create new record
        await addDoc(collection(db, 'attendances'), attendanceRecord);
      }

      alert(`${type.toUpperCase()} hours saved for ${employee.employeeName}`);
      fetchAttendanceForDate();
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance. Please try again.');
    }
  };

  const handleSaveAll = async () => {
    try {
      setLoading(true);
      const savePromises = [];

      employees.forEach(employee => {
        const data = attendanceData[employee.id];
        if (!data) return;

        ['rt', 'ot', 'np', 'hh'].forEach(type => {
          const value = data[type];
          if (value && value.trim() !== '') {
            const attendanceRecord = {
              employeeName: employee.employeeName,
              attendanceDate: selectedDate,
              attendanceType: type.toUpperCase(),
              hoursWorked: parseFloat(value) || 0,
              remarks: ''
            };

            // Check if record exists
            const attendancesRef = collection(db, 'attendances');
            const q = query(
              attendancesRef,
              where('employeeName', '==', employee.employeeName),
              where('attendanceDate', '==', selectedDate),
              where('attendanceType', '==', type.toUpperCase())
            );

            savePromises.push(
              getDocs(q).then(querySnapshot => {
                if (!querySnapshot.empty) {
                  return updateDoc(doc(db, 'attendances', querySnapshot.docs[0].id), attendanceRecord);
                } else {
                  return addDoc(collection(db, 'attendances'), attendanceRecord);
                }
              })
            );
          }
        });
      });

      await Promise.all(savePromises);
      alert('All attendance records saved successfully!');
      fetchAttendanceForDate();
    } catch (error) {
      console.error('Error saving attendances:', error);
      alert('Error saving attendances. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDownloadTemplate = () => {
    // Create a template with sample data
    const templateData = [
      ['Employee Name', 'Date', 'RT', 'OT', 'NP', 'HH'],
      ['John Doe', selectedDate || new Date().toISOString().split('T')[0], '8', '2', '0', '0'],
      ['Jane Smith', selectedDate || new Date().toISOString().split('T')[0], '8', '0', '0', '0'],
      ['Bob Johnson', selectedDate || new Date().toISOString().split('T')[0], '4', '0', '0', '4']
    ];

    const ws = XLSX.utils.aoa_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance Template');
    
    // Set column widths
    ws['!cols'] = [
      { wch: 20 }, // Employee Name
      { wch: 12 }, // Date
      { wch: 8 },  // RT
      { wch: 8 },  // OT
      { wch: 8 },  // NP
      { wch: 8 }   // HH
    ];

    XLSX.writeFile(wb, `Attendance_Template_${selectedDate || 'template'}.xlsx`);
  };

  const handleExcelImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length < 2) {
        alert('Excel file is empty or invalid. Please check the format.');
        setLoading(false);
        return;
      }

      // Get headers (first row)
      const headers = jsonData[0].map(h => String(h || '').trim());
      
      // Find column indices
      const employeeNameIndex = headers.findIndex(h => {
        const lower = h.toLowerCase();
        return (lower.includes('employee') && lower.includes('name')) || lower === 'employee name' || lower === 'name';
      });
      const dateIndex = headers.findIndex(h => {
        const lower = h.toLowerCase();
        return lower.includes('date') || lower === 'date';
      });
      const rtIndex = headers.findIndex(h => {
        const lower = h.toLowerCase();
        return lower === 'rt' || lower === 'regular time' || lower.includes('regular');
      });
      const otIndex = headers.findIndex(h => {
        const lower = h.toLowerCase();
        return lower === 'ot' || lower === 'overtime' || lower.includes('overtime');
      });
      const npIndex = headers.findIndex(h => {
        const lower = h.toLowerCase();
        return lower === 'np' || lower === 'no pay' || lower.includes('no pay');
      });
      const hhIndex = headers.findIndex(h => {
        const lower = h.toLowerCase();
        return lower === 'hh' || lower === 'half day' || lower.includes('half');
      });

      if (employeeNameIndex === -1) {
        alert('Could not find "Employee Name" column in Excel file.');
        setLoading(false);
        return;
      }

      // Parse and prepare preview data
      const previewRows = [];
      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (!row || row.length === 0) continue;

        const employeeName = String(row[employeeNameIndex] || '').trim();
        if (!employeeName) continue;

        // Find employee by name
        const employee = employees.find(emp => 
          emp.employeeName.toLowerCase() === employeeName.toLowerCase()
        );

        // Get date (use row date or selected date)
        let attendanceDate = selectedDate;
        if (dateIndex !== -1 && row[dateIndex]) {
          const dateValue = row[dateIndex];
          if (typeof dateValue === 'number') {
            // Excel date serial number
            const excelDate = XLSX.SSF.parse_date_code(dateValue);
            attendanceDate = `${excelDate.y}-${String(excelDate.m).padStart(2, '0')}-${String(excelDate.d).padStart(2, '0')}`;
          } else {
            // Try to parse date string
            const parsedDate = new Date(dateValue);
            if (!isNaN(parsedDate.getTime())) {
              attendanceDate = parsedDate.toISOString().split('T')[0];
            }
          }
        }

        // Get attendance values
        const rt = rtIndex !== -1 ? (row[rtIndex] || '') : '';
        const ot = otIndex !== -1 ? (row[otIndex] || '') : '';
        const np = npIndex !== -1 ? (row[npIndex] || '') : '';
        const hh = hhIndex !== -1 ? (row[hhIndex] || '') : '';

        previewRows.push({
          employeeName,
          employeeExists: !!employee,
          date: attendanceDate,
          rt: String(rt),
          ot: String(ot),
          np: String(np),
          hh: String(hh),
          originalRow: row,
          indices: { employeeNameIndex, dateIndex, rtIndex, otIndex, npIndex, hhIndex }
        });
      }

      // Store data for confirmation
      setPreviewData({
        headers,
        rows: previewRows,
        indices: { employeeNameIndex, dateIndex, rtIndex, otIndex, npIndex, hhIndex }
      });
      setExcelFile(file);
      setShowPreviewModal(true);
    } catch (error) {
      console.error('Error reading Excel:', error);
      alert('Error reading Excel file. Please check the format and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!previewData || !excelFile) return;

    try {
      setLoading(true);
      setShowPreviewModal(false);

      const { rows, indices } = previewData;
      let successCount = 0;
      let errorCount = 0;
      const errors = [];

      for (const rowData of rows) {
        const { employeeName, date: attendanceDate, rt, ot, np, hh, employeeExists, originalRow } = rowData;

        if (!employeeExists) {
          errorCount++;
          errors.push(`Employee "${employeeName}" not found`);
          continue;
        }

        // Find employee
        const employee = employees.find(emp => 
          emp.employeeName.toLowerCase() === employeeName.toLowerCase()
        );

        if (!employee) {
          errorCount++;
          errors.push(`Employee "${employeeName}" not found`);
          continue;
        }

        // Process attendance types
        const types = [
          { value: rt, type: 'RT', name: 'RT', index: indices.rtIndex },
          { value: ot, type: 'OT', name: 'OT', index: indices.otIndex },
          { value: np, type: 'NP', name: 'NP', index: indices.npIndex },
          { value: hh, type: 'HH', name: 'HH', index: indices.hhIndex }
        ];

        for (const { value, type, name } of types) {
          if (!value || value.trim() === '') continue;

          const hoursWorked = parseFloat(value);
          if (isNaN(hoursWorked) || hoursWorked < 0) continue;

          try {
            const attendanceRecord = {
              employeeName: employee.employeeName,
              attendanceDate: attendanceDate,
              attendanceType: type,
              hoursWorked: hoursWorked,
              remarks: 'Imported from Excel'
            };

            // Check if record exists
            const attendancesRef = collection(db, 'attendances');
            const q = query(
              attendancesRef,
              where('employeeName', '==', employee.employeeName),
              where('attendanceDate', '==', attendanceDate),
              where('attendanceType', '==', type)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
              await updateDoc(doc(db, 'attendances', querySnapshot.docs[0].id), attendanceRecord);
            } else {
              await addDoc(collection(db, 'attendances'), attendanceRecord);
            }
            successCount++;
          } catch (error) {
            console.error(`Error saving ${name} for ${employeeName}:`, error);
            errorCount++;
            errors.push(`Error saving ${name} for ${employeeName}`);
          }
        }
      }

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Clear preview data
      setPreviewData(null);
      setExcelFile(null);

      // Show results
      if (errorCount === 0) {
        alert(`Successfully imported ${successCount} attendance records!`);
      } else {
        alert(`Import completed with ${successCount} successful records and ${errorCount} errors.\n\nErrors:\n${errors.slice(0, 10).join('\n')}${errors.length > 10 ? `\n... and ${errors.length - 10} more` : ''}`);
      }

      // Refresh attendance data
      fetchAttendanceForDate();
    } catch (error) {
      console.error('Error importing Excel:', error);
      alert('Error importing Excel file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelImport = () => {
    setShowPreviewModal(false);
    setPreviewData(null);
    setExcelFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Real-time Clock */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Manage Attendance</h2>
            <p className="text-sm text-gray-600 mt-1">{formatDate(currentTime)}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-gray-900 font-mono">
              {formatTime(currentTime)}
            </div>
            <p className="text-sm text-gray-500 mt-1">Current Time</p>
          </div>
        </div>
        
        <div className="mt-4 flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">
            Select Date:
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <button
            onClick={handleSaveAll}
            disabled={loading}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
          >
            <FaSave className="text-sm" />
            <span>Save All</span>
          </button>
        
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
          >
            <FaFileExcel className="text-sm" />
            <span>Import Biometrics Logs</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleExcelImport}
            className="hidden"
          />
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee Name
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50">
                  Hourly Rate<br /><span className="text-xs font-normal">(PHP/hour)</span>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-green-50">
                  RT<br /><span className="text-xs font-normal">(Regular Time)</span>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50">
                  OT<br /><span className="text-xs font-normal">(Overtime)</span>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-red-50">
                  NP<br /><span className="text-xs font-normal">(No Pay)</span>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-yellow-50">
                  HH<br /><span className="text-xs font-normal">(Half Day)</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No employees found. Please add employees first.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => {
                  const hourlyRate = parseFloat(employeeRates[employee.id]) || 0;
                  
                  return (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {employee.employeeName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center bg-blue-50">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={employeeRates[employee.id] || ''}
                          onChange={(e) => handleHourlyRateChange(employee.id, e.target.value)}
                          onBlur={() => {
                            // Rate is saved on change, but we can add confirmation here if needed
                          }}
                          placeholder="0.00"
                          className="w-28 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400 bg-white"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center bg-green-50">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={attendanceData[employee.id]?.rt || ''}
                          onChange={(e) => handleInputChange(employee.id, 'rt', e.target.value)}
                          onBlur={() => handleSaveAttendance(employee.id, 'rt')}
                          placeholder="0.0"
                          className="w-24 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-400"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center bg-blue-50">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={attendanceData[employee.id]?.ot || ''}
                          onChange={(e) => handleInputChange(employee.id, 'ot', e.target.value)}
                          onBlur={() => handleSaveAttendance(employee.id, 'ot')}
                          placeholder="0.0"
                          className="w-24 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center bg-red-50">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={attendanceData[employee.id]?.np || ''}
                          onChange={(e) => handleInputChange(employee.id, 'np', e.target.value)}
                          onBlur={() => handleSaveAttendance(employee.id, 'np')}
                          placeholder="0.0"
                          className="w-24 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 placeholder:text-gray-400"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center bg-yellow-50">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={attendanceData[employee.id]?.hh || ''}
                          onChange={(e) => handleInputChange(employee.id, 'hh', e.target.value)}
                          onBlur={() => handleSaveAttendance(employee.id, 'hh')}
                          placeholder="0.0"
                          className="w-24 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 placeholder:text-gray-400"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Excel Import Preview Modal */}
      {showPreviewModal && previewData && (
        <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Review Excel Import</h3>
                  <p className="text-sm text-gray-600 mt-1">Please review the data before importing</p>
                </div>
                <button
                  onClick={handleCancelImport}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Total rows to import:</span> {previewData.rows.length}
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Valid employees:</span>{' '}
                  {previewData.rows.filter(r => r.employeeExists).length}
                </p>
                <p className="text-sm text-red-600">
                  <span className="font-semibold">Invalid employees:</span>{' '}
                  {previewData.rows.filter(r => !r.employeeExists).length}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 border border-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee Name</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase bg-green-50">RT</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase bg-blue-50">OT</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase bg-red-50">NP</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase bg-yellow-50">HH</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {previewData.rows.map((row, index) => (
                      <tr key={index} className={!row.employeeExists ? 'bg-red-50' : ''}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {row.employeeName}
                        </td>
                        <td className="px-4 py-3 text-center text-sm">
                          {row.employeeExists ? (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Valid</span>
                          ) : (
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">Not Found</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-gray-600">
                          {row.date}
                        </td>
                        <td className="px-4 py-3 text-center text-sm bg-green-50">
                          {row.rt || '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-sm bg-blue-50">
                          {row.ot || '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-sm bg-red-50">
                          {row.np || '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-sm bg-yellow-50">
                          {row.hh || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {previewData.rows.filter(r => !r.employeeExists).length > 0 && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    <span className="font-semibold">Warning:</span> Some employees were not found in the system. 
                    These rows will be skipped during import. Please make sure employee names match exactly.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={handleCancelImport}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={loading || previewData.rows.filter(r => r.employeeExists).length === 0}
                className="px-6 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Importing...' : 'Confirm Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
