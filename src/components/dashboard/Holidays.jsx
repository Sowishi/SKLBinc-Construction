import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaCalendar } from 'react-icons/fa';

const Holidays = ({ user }) => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHolidays();
  }, []);

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      // For now, using a static list. In production, this would come from a 'holidays' collection
      const holidaysList = [
        { id: '1', name: 'New Year\'s Day', date: '2024-01-01', type: 'Regular Holiday' },
        { id: '2', name: 'Araw ng Kagitingan', date: '2024-04-09', type: 'Regular Holiday' },
        { id: '3', name: 'Maundy Thursday', date: '2024-03-28', type: 'Regular Holiday' },
        { id: '4', name: 'Good Friday', date: '2024-03-29', type: 'Regular Holiday' },
        { id: '5', name: 'Labor Day', date: '2024-05-01', type: 'Regular Holiday' },
        { id: '6', name: 'Independence Day', date: '2024-06-12', type: 'Regular Holiday' },
        { id: '7', name: 'National Heroes Day', date: '2024-08-26', type: 'Regular Holiday' },
        { id: '8', name: 'Bonifacio Day', date: '2024-11-30', type: 'Regular Holiday' },
        { id: '9', name: 'Rizal Day', date: '2024-12-30', type: 'Regular Holiday' },
        { id: '10', name: 'Christmas Day', date: '2024-12-25', type: 'Regular Holiday' }
      ];
      setHolidays(holidaysList);
    } catch (error) {
      console.error('Error fetching holidays:', error);
      alert('Error fetching holidays. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isReadOnly = user?.role === 'Warehouse In Charge';

  return (
    <div className="space-y-6">
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaCalendar className="mr-2 text-yellow-600" />
              Manage Holidays
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {isReadOnly ? 'View holidays calendar' : 'Manage company holidays'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Holiday Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="3" className="px-6 py-4 text-center text-gray-500">
                    Loading holidays...
                  </td>
                </tr>
              ) : holidays.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-4 text-center text-gray-500">
                    No holidays found.
                  </td>
                </tr>
              ) : (
                holidays.map((holiday) => (
                  <tr key={holiday.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {holiday.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(holiday.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        {holiday.type}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isReadOnly && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> You have view-only access to holidays. Contact an administrator to make changes.
          </p>
        </div>
      )}
    </div>
  );
};

export default Holidays;

