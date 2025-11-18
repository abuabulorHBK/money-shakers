
import React, { useState, useEffect } from 'react';
import { Student } from '../types';

interface StudentFormProps {
  student?: Student | null;
  onSave: (student: Omit<Student, 'id' | 'feePaid' | 'balance'> | Student) => void;
  onClose: () => void;
}

const StudentForm: React.FC<StudentFormProps> = ({ student, onSave, onClose }) => {
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [feeTotal, setFeeTotal] = useState('');
  
  const isEditing = !!student;

  useEffect(() => {
    if (isEditing) {
      setName(student.name);
      setClassName(student.class);
      setParentName(student.parentName);
      setPhone(student.phone);
      setFeeTotal(student.feeTotal.toString());
    }
  }, [student, isEditing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !className || !parentName || !phone || !feeTotal) {
      alert('Please fill all fields.');
      return;
    }
    const parsedFeeTotal = parseFloat(feeTotal);

    if (isEditing) {
      onSave({
        ...student,
        name,
        class: className,
        parentName,
        phone,
        feeTotal: parsedFeeTotal,
        balance: parsedFeeTotal - student.feePaid,
      });
    } else {
      onSave({
        name,
        class: className,
        parentName,
        phone,
        feeTotal: parsedFeeTotal,
      });
    }
  };
  
  const inputClasses = "w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  const labelClasses = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale">
        <h2 id="modal-title" className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{isEditing ? 'Edit Student' : 'Add New Student'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className={labelClasses}>Student Name</label>
            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className={inputClasses} required />
          </div>
          <div>
            <label htmlFor="class" className={labelClasses}>Class</label>
            <input type="text" id="class" value={className} onChange={e => setClassName(e.target.value)} className={inputClasses} required />
          </div>
          <div>
            <label htmlFor="parentName" className={labelClasses}>Parent Name</label>
            <input type="text" id="parentName" value={parentName} onChange={e => setParentName(e.target.value)} className={inputClasses} required />
          </div>
          <div>
            <label htmlFor="phone" className={labelClasses}>Phone</label>
            <input type="tel" id="phone" value={phone} onChange={e => setPhone(e.target.value)} className={inputClasses} required />
          </div>
          <div>
            <label htmlFor="feeTotal" className={labelClasses}>Total Fee</label>
            <input type="number" id="feeTotal" value={feeTotal} onChange={e => setFeeTotal(e.target.value)} className={inputClasses} required min="0" step="any" />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
              {isEditing ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from {
            transform: scale(0.95);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-fade-in-scale {
          animation: fade-in-scale 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default StudentForm;
