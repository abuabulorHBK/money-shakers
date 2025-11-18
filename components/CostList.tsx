import React, { useState, useMemo } from 'react';
import { Cost } from '../types';
import CostForm from './CostForm';

interface CostListProps {
  costs: Cost[];
  onAddCost: (costData: Omit<Cost, 'id'>) => void;
  onEditCost: (cost: Cost) => void;
}

const CostList: React.FC<CostListProps> = ({ costs, onAddCost, onEditCost }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Cost; direction: 'ascending' | 'descending' } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCost, setEditingCost] = useState<Cost | null>(null);

  const filteredCosts = useMemo(() => {
    return costs.filter(c =>
      c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.amount.toString().includes(searchTerm)
    );
  }, [costs, searchTerm]);

  const sortedCosts = useMemo(() => {
    let sortableItems = [...filteredCosts];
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
  }, [filteredCosts, sortConfig]);

  const requestSort = (key: keyof Cost) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: keyof Cost) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };

  const handleSaveCost = (costData: Omit<Cost, 'id'> | Cost) => {
    if ('id' in costData) {
      onEditCost(costData);
    } else {
      onAddCost(costData);
    }
    handleCloseModal();
  };

  const handleOpenAddModal = () => {
    setEditingCost(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cost: Cost) => {
    setEditingCost(cost);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCost(null);
  };

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  
  const THEAD_CLASSES = "px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer";

  return (
    <>
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Operational Costs</h2>
        
        <div className="flex justify-between items-center">
          <input
            type="text"
            placeholder="Search costs..."
            className="w-full md:w-1/3 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition flex items-center gap-2"
          >
            Add Cost
          </button>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('date')}>Date {getSortIndicator('date')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('category')}>Category {getSortIndicator('category')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('amount')}>Amount {getSortIndicator('amount')}</th>
                <th scope="col" className={THEAD_CLASSES} onClick={() => requestSort('description')}>Description {getSortIndicator('description')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {sortedCosts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-gray-500 dark:text-gray-400">
                    No costs have been recorded yet.
                  </td>
                </tr>
              ) : (
                sortedCosts.map(cost => (
                  <tr key={cost.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{cost.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{cost.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{formatCurrency(cost.amount)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">{cost.description}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleOpenEditModal(cost)}
                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {isModalOpen && (
        <CostForm 
          cost={editingCost}
          onSave={handleSaveCost} 
          onClose={handleCloseModal} 
        />
      )}
    </>
  );
};

export default CostList;
