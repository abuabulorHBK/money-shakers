import React, { useState, useEffect } from 'react';
import { Cost, CostCategory } from '../types';
import { DollarIcon, CalendarIcon, TagIcon, PencilIcon } from './Icons';

interface CostFormProps {
  cost?: Cost | null;
  onSave: (cost: Omit<Cost, 'id'> | Cost) => void;
  onClose: () => void;
}

const CostForm: React.FC<CostFormProps> = ({ cost, onSave, onClose }) => {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<CostCategory>(CostCategory.TEACHER_PAY);
  const [description, setDescription] = useState('');
  
  const isEditing = !!cost;

  useEffect(() => {
    if (isEditing) {
      setAmount(cost.amount.toString());
      setDate(cost.date);
      setCategory(cost.category);
      setDescription(cost.description);
    }
  }, [cost, isEditing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !date || !category || !description) {
      alert('Please fill all fields.');
      return;
    }

    if (isEditing) {
      onSave({
        ...cost,
        amount: parseFloat(amount),
        date,
        category,
        description,
      });
    } else {
      onSave({
        amount: parseFloat(amount),
        date,
        category,
        description,
      });
    }
  };
  
  const inputClasses = "w-full pl-10 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  const labelClasses = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
  const iconWrapperClasses = "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-lg transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale">
        <h2 id="modal-title" className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{isEditing ? 'Edit Cost' : 'Add New Cost'}</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="amount" className={labelClasses}>Amount</label>
              <div className="relative">
                <div className={iconWrapperClasses}><DollarIcon /></div>
                <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)} className={inputClasses} required min="0" step="any" placeholder="0.00" />
              </div>
            </div>
            <div>
              <label htmlFor="date" className={labelClasses}>Date</label>
              <div className="relative">
                <div className={iconWrapperClasses}><CalendarIcon /></div>
                <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className={inputClasses} required />
              </div>
            </div>
          </div>
          
          <div>
            <label htmlFor="category" className={labelClasses}>Category</label>
            <div className="relative">
                <div className={iconWrapperClasses}><TagIcon /></div>
                <select id="category" value={category} onChange={e => setCategory(e.target.value as CostCategory)} className={inputClasses}>
                    {Object.values(CostCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className={labelClasses}>Description</label>
            <div className="relative">
                <div className="absolute top-3 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><PencilIcon /></div>
                <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className={`${inputClasses} h-24`} required placeholder="e.g., Salary for Mr. Davison - Physics" />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
              {isEditing ? 'Save Changes' : 'Add Cost'}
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

export default CostForm;