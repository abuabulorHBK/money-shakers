

import React, { useState, useMemo, Fragment } from 'react';
import { Student, Payment } from '../types';
import StudentForm from './StudentForm';

interface StudentListProps {
  students: Student[];
  payments: Payment[];
  onAddStudent: (studentData: Omit<Student, 'id' | 'feePaid' | 'balance'>) => void;
  onEditStudent: (student: Student) => void;
}

type EnrichedStudent = Student & {
  paymentCount: number;
  recentPayments: Payment[];
};

const StudentList: React.FC<StudentListProps> = ({ students, payments, onAddStudent, onEditStudent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof EnrichedStudent; direction: 'ascending' | 'descending' } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  const enrichedStudents: EnrichedStudent[] = useMemo(() => {
    return students.map(student => {
      const studentPayments = payments
        .filter(p => p.studentId === student.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      return {
        ...student,
        paymentCount: studentPayments.length,
        recentPayments: studentPayments,
      };
    });
  }, [students, payments]);

  const filteredStudents = useMemo(() => {
    return enrichedStudents.filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.class.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [enrichedStudents, searchTerm]);

  const sortedStudents = useMemo(() => {
    let sortableItems = [...filteredStudents];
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
  }, [filteredStudents, sortConfig]);

  const totals = useMemo(() => {
    return filteredStudents.reduce((acc, student) => {
        acc.feeTotal += student.feeTotal;
        acc.feePaid += student.feePaid;
        acc.balance += student.balance;
        return acc;
    }, { feeTotal: 0, feePaid: 0, balance: 0 });
  }, [filteredStudents]);

  const requestSort = (key: keyof EnrichedStudent) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: keyof EnrichedStudent) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };
  
  const handleRowClick = (studentId: string) => {
    setExpandedStudentId(prevId => (prevId === studentId ? null : studentId));
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Student Name', 'Class', 'Parent Name', 'Phone', 'Fee Total', 'Fee Paid', 'Balance', 'Total Payments', 'Last Payment Date', 'Last Payment Amount'];
    const rows = sortedStudents.map(s => {
      const lastPayment = s.recentPayments[0]; // Most recent payment is first in the sorted array
      return [
        s.id, 
        s.name, 
        s.class, 
        s.parentName, 
        s.phone, 
        s.feeTotal, 
        s.feePaid, 
        s.balance, 
        s.paymentCount,
        lastPayment ? lastPayment.date : 'N/A',
        lastPayment ? lastPayment.amount : 'N/A'
      ].join(',');
    });
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "students_with_payments.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleSaveStudent = (studentData: Omit<Student, 'id' | 'feePaid' | 'balance'> | Student) => {
    if ('id' in studentData) {
      onEditStudent(studentData);
    } else {
      onAddStudent(studentData);
    }
    setIsModalOpen(false);
    setEditingStudent(null);
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e: React.MouseEvent, student: Student) => {
    e.stopPropagation(); // Prevent row from expanding when clicking edit
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
  }

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  
  const THEAD_CLASSES = "px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none";

  return (
    <>
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Students</h2>
        
        <div className="flex justify-between items-center">
          <input
            type="text"
            placeholder="Search by name, parent, class..."
            className="w-full md:w-1/3 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <div className="flex items-center gap-4">
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
              Add Student
            </button>
            <button
              onClick={exportToCSV}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Export to CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('name')}>Student Name {getSortIndicator('name')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('class')}>Class {getSortIndicator('class')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('parentName')}>Parent Name {getSortIndicator('parentName')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('phone')}>Phone {getSortIndicator('phone')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('feeTotal')}>Fee Total {getSortIndicator('feeTotal')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('feePaid')}>Fee Paid {getSortIndicator('feePaid')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('balance')}>Balance {getSortIndicator('balance')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('paymentCount')}>Payments {getSortIndicator('paymentCount')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {sortedStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center p-8 text-gray-500 dark:text-gray-400">
                    No students found. Add a new student to get started!
                  </td>
                </tr>
              ) : (
                sortedStudents.map(student => (
                  <Fragment key={student.id}>
                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => handleRowClick(student.id)}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        <span className="mr-2">{expandedStudentId === student.id ? '▼' : '►'}</span>
                        {student.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{student.class}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{student.parentName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{student.phone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{formatCurrency(student.feeTotal)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{formatCurrency(student.feePaid)}</td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${student.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>{formatCurrency(student.balance)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-300">{student.paymentCount}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={(e) => handleOpenEditModal(e, student)}
                          className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                    {expandedStudentId === student.id && (
                      <tr className="bg-gray-100 dark:bg-gray-900">
                        <td colSpan={9} className="p-4">
                          <div className="p-4 bg-white dark:bg-gray-800 rounded-md shadow-inner">
                            <h4 className="text-md font-semibold mb-2 text-gray-800 dark:text-gray-100">Payment History</h4>
                            {student.recentPayments.length > 0 ? (
                              <table className="min-w-full text-sm">
                                <thead className="text-left text-gray-500 dark:text-gray-400">
                                  <tr>
                                    <th className="py-1 pr-4">Date</th>
                                    <th className="py-1 pr-4">Amount</th>
                                    <th className="py-1 pr-4">Method</th>
                                    <th className="py-1">Reference</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {student.recentPayments.map(p => (
                                    <tr key={p.id} className="border-t border-gray-200 dark:border-gray-700">
                                      <td className="py-2 pr-4">{p.date}</td>
                                      <td className="py-2 pr-4">{formatCurrency(p.amount)}</td>
                                      <td className="py-2 pr-4">{p.paymentMethod}</td>
                                      <td className="py-2">{p.transactionReference || 'N/A'}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <p className="text-gray-500 dark:text-gray-400">No payments recorded for this student.</p>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              )}
            </tbody>
            {sortedStudents.length > 0 && (
              <tfoot className="bg-gray-100 dark:bg-gray-700 font-semibold border-t-2 border-gray-300 dark:border-gray-600">
                <tr>
                  <td className="px-6 py-4 text-sm text-right text-gray-800 dark:text-gray-100" colSpan={4}>Totals:</td>
                  <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-100 whitespace-nowrap">{formatCurrency(totals.feeTotal)}</td>
                  <td className="px-6 py-4 text-sm text-green-600 dark:text-green-400 whitespace-nowrap">{formatCurrency(totals.feePaid)}</td>
                  <td className={`px-6 py-4 text-sm whitespace-nowrap ${totals.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>{formatCurrency(totals.balance)}</td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
      {isModalOpen && (
        <StudentForm 
          student={editingStudent}
          onSave={handleSaveStudent} 
          onClose={handleCloseModal} 
        />
      )}
    </>
  );
};

export default StudentList;
