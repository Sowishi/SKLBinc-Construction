import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaFilePdf, FaDownload } from 'react-icons/fa';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logo from '../../assets/logo.png';

const Reports = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const inventoryRef = collection(db, 'inventory');
      const q = query(inventoryRef, orderBy('materials', 'asc'));
      const querySnapshot = await getDocs(q);
      const inventoryData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setInventory(inventoryData);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      alert('Error fetching inventory. Please try again.');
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

  const calculateTotalValue = () => {
    return inventory.reduce((sum, item) => {
      return sum + (parseFloat(item.currentStock || 0) * parseFloat(item.pricePerUnit || 0));
    }, 0);
  };

  const calculateTotalStock = () => {
    return inventory.reduce((sum, item) => {
      return sum + parseFloat(item.currentStock || 0);
    }, 0);
  };

  const getLowStockItems = () => {
    return inventory.filter(item => parseFloat(item.currentStock || 0) < 10);
  };

  const exportToPDF = async () => {
    const doc = new jsPDF();
    const currentDate = new Date().toLocaleDateString();
    const pageWidth = doc.internal.pageSize.width;
    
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
            doc.addImage(imgData, 'PNG', pageWidth / 2 - 10, 10, 20, 20);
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
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text('SKLBinc Construction', pageWidth / 2, 35, { align: 'center' });
    
    doc.setFontSize(16);
    doc.text('Inventory Report', pageWidth / 2, 43, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${currentDate}`, pageWidth / 2, 50, { align: 'center' });
    
    // Prepare table data
    const tableData = inventory.map(item => [
      item.materials,
      item.unit,
      parseFloat(item.currentStock || 0).toFixed(2),
      formatCurrency(item.pricePerUnit),
      formatCurrency((parseFloat(item.currentStock || 0) * parseFloat(item.pricePerUnit || 0)))
    ]);

    // Add table (centered with margins)
    doc.autoTable({
      head: [['Materials', 'Unit', 'Current Stock', 'Price Per Unit', 'Total Value']],
      body: tableData,
      startY: 55,
      theme: 'striped',
      margin: { left: 14, right: 14 },
      headStyles: {
        fillColor: [234, 179, 8], // Yellow color
        textColor: [0, 0, 0],
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 9,
        cellPadding: 3
      },
      columnStyles: {
        0: { cellWidth: 70 },
        1: { cellWidth: 25, halign: 'center' },
        2: { cellWidth: 30, halign: 'right' },
        3: { cellWidth: 35, halign: 'right' },
        4: { cellWidth: 35, halign: 'right' }
      }
    });

    // Add summary section
    let finalY = 60;
    if (doc.lastAutoTable && doc.lastAutoTable.finalY) {
      finalY = doc.lastAutoTable.finalY + 10;
    } else {
      // Estimate position based on number of rows
      const rowsPerPage = 25;
      const estimatedPages = Math.ceil(tableData.length / rowsPerPage);
      finalY = 45 + (estimatedPages * 200);
    }
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary', pageWidth / 2, finalY, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Items: ${inventory.length}`, pageWidth / 2, finalY + 10, { align: 'center' });
    doc.text(`Total Stock Quantity: ${calculateTotalStock().toFixed(2)}`, pageWidth / 2, finalY + 16, { align: 'center' });
    doc.text(`Total Inventory Value: ${formatCurrency(calculateTotalValue())}`, pageWidth / 2, finalY + 22, { align: 'center' });
    
    const lowStockItems = getLowStockItems();
    if (lowStockItems.length > 0) {
      doc.setTextColor(220, 38, 38); // Red color
      doc.text(`Low Stock Items: ${lowStockItems.length}`, pageWidth / 2, finalY + 28, { align: 'center' });
      doc.setTextColor(0, 0, 0);
    }

    // Add low stock items list if any
    if (lowStockItems.length > 0) {
      const lowStockY = finalY + 38;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(220, 38, 38);
      doc.text('Low Stock Items (< 10 units):', pageWidth / 2, lowStockY, { align: 'center' });
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      lowStockItems.forEach((item, index) => {
        doc.text(
          `${index + 1}. ${item.materials} - ${item.currentStock} ${item.unit}`,
          pageWidth / 2,
          lowStockY + 6 + (index * 5),
          { align: 'center' }
        );
      });
    }

    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    // Save the PDF
    doc.save(`Inventory_Report_${currentDate.replace(/\//g, '-')}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaFilePdf className="mr-2 text-red-600" />
              Generate Reports
            </h2>
            <p className="text-sm text-gray-600 mt-1">View and export inventory reports</p>
          </div>
          <button
            onClick={exportToPDF}
            disabled={loading || inventory.length === 0}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaDownload className="text-sm" />
            <span>Export to PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <FaFilePdf className="text-2xl text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Items</p>
              <p className="text-2xl font-bold text-gray-900">{inventory.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <span className="text-2xl">📦</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Stock</p>
              <p className="text-2xl font-bold text-gray-900">{calculateTotalStock().toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-full">
              <span className="text-2xl">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(calculateTotalValue())}</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-full">
              <span className="text-2xl">⚠️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-red-600">{getLowStockItems().length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Report Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Inventory Report</h3>
          <p className="text-sm text-gray-600 mt-1">All inventory items as of {new Date().toLocaleDateString()}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Materials
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unit
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Stock
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price Per Unit
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Value
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    Loading inventory data...
                  </td>
                </tr>
              ) : inventory.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No inventory items found. Please add items to the inventory first.
                  </td>
                </tr>
              ) : (
                inventory.map((item) => {
                  const totalValue = (parseFloat(item.currentStock || 0) * parseFloat(item.pricePerUnit || 0)).toFixed(2);
                  const isLowStock = parseFloat(item.currentStock || 0) < 10;
                  
                  return (
                    <tr key={item.id} className={isLowStock ? 'bg-red-50' : 'hover:bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.materials}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <span className={isLowStock ? 'text-red-600 font-bold' : 'text-gray-900'}>
                          {item.currentStock}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                        {formatCurrency(item.pricePerUnit)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold text-green-700">
                        {formatCurrency(totalValue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {isLowStock ? (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            In Stock
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {inventory.length > 0 && (
              <tfoot className="bg-gray-100">
                <tr>
                  <td colSpan="2" className="px-6 py-3 text-right text-sm font-bold text-gray-900">
                    Totals:
                  </td>
                  <td className="px-6 py-3 text-center text-sm font-bold text-gray-900">
                    {calculateTotalStock().toFixed(2)}
                  </td>
                  <td className="px-6 py-3 text-center text-sm font-bold text-gray-900">
                    -
                  </td>
                  <td className="px-6 py-3 text-center text-sm font-bold text-green-700">
                    {formatCurrency(calculateTotalValue())}
                  </td>
                  <td className="px-6 py-3 text-center"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Low Stock Alert */}
      {getLowStockItems().length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-red-900 mb-2">⚠️ Low Stock Alert</h3>
          <p className="text-sm text-red-800 mb-2">
            The following items are running low on stock (less than 10 units):
          </p>
          <ul className="text-sm text-red-800 space-y-1">
            {getLowStockItems().map((item, index) => (
              <li key={item.id}>
                {index + 1}. <strong>{item.materials}</strong> - {item.currentStock} {item.unit} remaining
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Reports;

