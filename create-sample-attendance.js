import * as XLSX from 'xlsx';

// Create sample attendance data
const sampleData = [
  ['Employee Name', 'Date', 'RT', 'OT', 'NP', 'HH'],
  ['John Doe', new Date().toISOString().split('T')[0], '8', '2', '0', '0'],
  ['Jane Smith', new Date().toISOString().split('T')[0], '8', '0', '0', '0'],
  ['Bob Johnson', new Date().toISOString().split('T')[0], '4', '0', '0', '4'],
  ['Alice Williams', new Date().toISOString().split('T')[0], '8', '1.5', '0', '0'],
  ['Charlie Brown', new Date().toISOString().split('T')[0], '8', '0', '0', '0']
];

// Create worksheet
const ws = XLSX.utils.aoa_to_sheet(sampleData);

// Set column widths
ws['!cols'] = [
  { wch: 20 }, // Employee Name
  { wch: 12 }, // Date
  { wch: 8 },  // RT
  { wch: 8 },  // OT
  { wch: 8 },  // NP
  { wch: 8 }   // HH
];

// Create workbook
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'Attendance');

// Write file
XLSX.writeFile(wb, 'sample_attendance.xlsx');
console.log('Sample attendance file created: sample_attendance.xlsx');

