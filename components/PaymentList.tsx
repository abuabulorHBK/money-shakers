

import React, { useState, useMemo } from 'react';
import { Payment, Student } from '../types';

interface PaymentListProps {
  payments: Payment[];
  students: Student[];
}

const PaymentList: React.FC<PaymentListProps> = ({ payments, students }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof EnrichedPayment; direction: 'ascending' | 'descending' } | null>(null);

  type EnrichedPayment = Payment & { studentName: string; className: string; parentName: string; phone: string; };

  const enrichedPayments: EnrichedPayment[] = useMemo(() => {
    const studentMap = new Map<string, Student>(students.map(s => [s.id, s]));
    return payments.map(p => {
      const student = studentMap.get(p.studentId);
      return {
        ...p,
        studentName: student?.name || 'Unknown',
        className: student?.class || 'N/A',
        parentName: student?.parentName || 'N/A',
        phone: student?.phone || 'N/A',
      };
    });
  }, [payments, students]);

  const filteredPayments = useMemo(() => {
    return enrichedPayments.filter(p =>
      p.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.date.includes(searchTerm) ||
      p.amount.toString().includes(searchTerm)
    );
  }, [enrichedPayments, searchTerm]);

  const sortedPayments = useMemo(() => {
    let sortableItems = [...filteredPayments];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredPayments, sortConfig]);

  const requestSort = (key: keyof EnrichedPayment) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: keyof EnrichedPayment) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Student Name', 'Parent Name', 'Phone', 'Class', 'Amount', 'Date', 'Payment Method', 'Reference'];
    const rows = sortedPayments.map(p => 
      [p.id, p.studentName, p.parentName, p.phone, p.className, p.amount, p.date, p.paymentMethod, p.transactionReference || ''].join(',')
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "payments.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  
  const THEAD_CLASSES = "px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer";

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">All Payments</h2>
      
      <div className="flex justify-between items-center">
        <input
          type="text"
          placeholder="Search by student, parent, phone..."
          className="w-full md:w-1/3 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <button
          onClick={exportToCSV}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Export to CSV
        </button>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('studentName')}>Student Name {getSortIndicator('studentName')}</th>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('parentName')}>Parent Name {getSortIndicator('parentName')}</th>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('phone')}>Phone {getSortIndicator('phone')}</th>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('className')}>Class {getSortIndicator('className')}</th>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('amount')}>Amount {getSortIndicator('amount')}</th>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('date')}>Date {getSortIndicator('date')}</th>
              <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('paymentMethod')}>Method {getSortIndicator('paymentMethod')}</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Reference</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {sortedPayments.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center p-8 text-gray-500 dark:text-gray-400">
                  No payments have been recorded yet.
                </td>
              </tr>
            ) : (
              sortedPayments.map(payment => (
                <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{payment.studentName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{payment.parentName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{payment.phone}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{payment.className}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{formatCurrency(payment.amount)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{payment.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{payment.paymentMethod}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{payment.transactionReference}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentList;
