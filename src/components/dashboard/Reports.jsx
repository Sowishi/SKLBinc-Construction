import React, { useState, useEffect, useRef } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaFilePdf, FaDownload } from 'react-icons/fa';
import { usePDF } from 'react-to-pdf';
import logo from '../../assets/logo.png';

const Reports = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toPDF, targetRef } = usePDF({
    filename: `Inventory_Report_${new Date().toISOString().split('T')[0]}.pdf`,
    page: {
      margin: 20,
      format: 'a4',
      orientation: 'portrait'
    }
  });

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

  const exportToPDF = () => {
    toPDF();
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

      {/* PDF Content (Hidden but used for PDF generation) */}
      <div ref={targetRef} style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm' }}>
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
          {/* Header with Logo */}
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <img src={logo} alt="SKLBinc Logo" style={{ height: '60px', marginBottom: '10px' }} />
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0', color: '#000' }}>
              SKLBinc Construction
            </h1>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '10px 0', color: '#000' }}>
              Inventory Report
            </h2>
            <p style={{ fontSize: '12px', color: '#666', margin: '5px 0' }}>
              Generated on: {new Date().toLocaleDateString()}
            </p>
          </div>

          {/* Summary Section */}
          <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '12px' }}>
              <div><strong>Total Items:</strong> {inventory.length}</div>
              <div><strong>Total Stock Quantity:</strong> {calculateTotalStock().toFixed(2)}</div>
              <div><strong>Total Inventory Value:</strong> {formatCurrency(calculateTotalValue())}</div>
              <div><strong>Low Stock Items:</strong> {getLowStockItems().length}</div>
            </div>
          </div>

          {/* Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '11px' }}>
            <thead>
              <tr style={{ backgroundColor: '#fbbf24', color: '#000' }}>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left', fontWeight: 'bold' }}>Materials</th>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center', fontWeight: 'bold' }}>Unit</th>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Current Stock</th>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Price Per Unit</th>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>Total Value</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item, index) => {
                const totalValue = (parseFloat(item.currentStock || 0) * parseFloat(item.pricePerUnit || 0));
                return (
                  <tr key={item.id} style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#f9fafb' }}>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{item.materials}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{item.unit}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right' }}>{parseFloat(item.currentStock || 0).toFixed(2)}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right' }}>{formatCurrency(item.pricePerUnit)}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>{formatCurrency(totalValue)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ backgroundColor: '#e5e7eb', fontWeight: 'bold' }}>
                <td colSpan="2" style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>Totals:</td>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>{calculateTotalStock().toFixed(2)}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>-</td>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right', color: '#059669' }}>{formatCurrency(calculateTotalValue())}</td>
              </tr>
            </tfoot>
          </table>

          {/* Low Stock Items */}
          {getLowStockItems().length > 0 && (
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 'bold', color: '#dc2626', marginBottom: '10px' }}>
                ⚠️ Low Stock Items (&lt; 10 units)
              </h3>
              <ul style={{ fontSize: '11px', color: '#991b1b', paddingLeft: '20px' }}>
                {getLowStockItems().map((item, index) => (
                  <li key={item.id} style={{ marginBottom: '5px' }}>
                    {index + 1}. <strong>{item.materials}</strong> - {item.currentStock} {item.unit}
                  </li>
                ))}
              </ul>
            </div>
          )}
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

