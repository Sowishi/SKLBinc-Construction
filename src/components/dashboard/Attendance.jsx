import React, { useState, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaEdit, FaTrash, FaSave } from 'react-icons/fa';

const Attendance = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchEmployees();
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
    const numericValue = value.replace(/[^0-9.]/g, '');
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
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                    No employees found. Please add employees first.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {employee.employeeName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center bg-green-50">
                      <input
                        type="text"
                        value={attendanceData[employee.id]?.rt || ''}
                        onChange={(e) => handleInputChange(employee.id, 'rt', e.target.value)}
                        onBlur={() => handleSaveAttendance(employee.id, 'rt')}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center bg-blue-50">
                      <input
                        type="text"
                        value={attendanceData[employee.id]?.ot || ''}
                        onChange={(e) => handleInputChange(employee.id, 'ot', e.target.value)}
                        onBlur={() => handleSaveAttendance(employee.id, 'ot')}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center bg-red-50">
                      <input
                        type="text"
                        value={attendanceData[employee.id]?.np || ''}
                        onChange={(e) => handleInputChange(employee.id, 'np', e.target.value)}
                        onBlur={() => handleSaveAttendance(employee.id, 'np')}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center bg-yellow-50">
                      <input
                        type="text"
                        value={attendanceData[employee.id]?.hh || ''}
                        onChange={(e) => handleInputChange(employee.id, 'hh', e.target.value)}
                        onBlur={() => handleSaveAttendance(employee.id, 'hh')}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
