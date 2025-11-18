import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Payment, Student, Tab, Cost } from './types';
import { mockStudents, mockPayments, mockCosts } from './data/mockData';
import Dashboard from './components/Dashboard';
import PaymentList from './components/PaymentList';
import StudentList from './components/StudentList';
import PaymentForm from './components/PaymentForm';
import AISummary from './components/AISummary';
import ValuationProjection from './components/ValuationProjection';
import CostList from './components/CostList';
import { n8nService } from './services/n8nService';
import { HeaderIcon, DashboardIcon, ListIcon, StudentsIcon, AddIcon, AiIcon, ValuationIcon, CostsIcon, SunIcon, MoonIcon } from './components/Icons';

const App: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [costs, setCosts] = useState<Cost[]>(mockCosts);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
        const savedTheme = window.localStorage.getItem('theme');
        if (savedTheme) return savedTheme;
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleAddPayment = useCallback((newPayment: Omit<Payment, 'id'>) => {
    setPayments(prevPayments => {
      const newPayments = [...prevPayments, { ...newPayment, id: `PAY${Date.now()}` }];
      
      // Update student balance
      setStudents(prevStudents => 
        prevStudents.map(s => 
          s.id === newPayment.studentId 
            ? { ...s, feePaid: s.feePaid + newPayment.amount, balance: s.feeTotal - (s.feePaid + newPayment.amount) } 
            : s
        )
      );
      
      const student = students.find(s => s.id === newPayment.studentId);
      if (student) {
        n8nService.sendPayment(newPayment, student);
      }
      
      return newPayments;
    });
  }, [students]);

  const handleAddStudent = useCallback((studentData: Omit<Student, 'id' | 'feePaid' | 'balance'>) => {
    setStudents(prevStudents => {
      const newStudent: Student = {
        ...studentData,
        id: `STU${Date.now()}`,
        feePaid: 0,
        balance: studentData.feeTotal,
      };
      return [...prevStudents, newStudent];
    });
  }, []);

  const handleEditStudent = useCallback((updatedStudent: Student) => {
    setStudents(prevStudents => 
      prevStudents.map(s => s.id === updatedStudent.id ? updatedStudent : s)
    );
  }, []);

  const handleAddCost = useCallback((costData: Omit<Cost, 'id'>) => {
    setCosts(prevCosts => {
      const newCost: Cost = {
        ...costData,
        id: `CST${Date.now()}`,
      };
      return [...prevCosts, newCost];
    });
  }, []);
  
  const handleEditCost = useCallback((updatedCost: Cost) => {
    setCosts(prevCosts => 
      prevCosts.map(c => c.id === updatedCost.id ? updatedCost : c)
    );
  }, []);

  const TABS = [
    { id: Tab.DASHBOARD, label: 'Dashboard', icon: <DashboardIcon /> },
    { id: Tab.PAYMENTS, label: 'All Payments', icon: <ListIcon /> },
    { id: Tab.STUDENTS, label: 'Students', icon: <StudentsIcon /> },
    { id: Tab.COSTS, label: 'Costs', icon: <CostsIcon /> },
    { id: Tab.ADD_PAYMENT, label: 'Add Payment', icon: <AddIcon /> },
    { id: Tab.AI_SUMMARY, label: 'AI Summary', icon: <AiIcon /> },
    { id: Tab.VALUATION, label: 'Projection', icon: <ValuationIcon /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case Tab.DASHBOARD:
        return <Dashboard payments={payments} students={students} costs={costs} />;
      case Tab.PAYMENTS:
        return <PaymentList payments={payments} students={students} />;
      case Tab.STUDENTS:
        return <StudentList students={students} payments={payments} onAddStudent={handleAddStudent} onEditStudent={handleEditStudent} />;
      case Tab.COSTS:
        return <CostList costs={costs} onAddCost={handleAddCost} onEditCost={handleEditCost} />;
      case Tab.ADD_PAYMENT:
        return <PaymentForm students={students} onAddPayment={handleAddPayment} />;
      case Tab.AI_SUMMARY:
        return <AISummary payments={payments} students={students} />;
      case Tab.VALUATION:
        return <ValuationProjection students={students} costs={costs} payments={payments} />;
      default:
        return <Dashboard payments={payments} students={students} costs={costs} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="h-16 flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-4">
          <div className="flex items-center">
            <HeaderIcon />
            <h1 className="text-xl font-bold text-gray-800 dark:text-white ml-2">Mone Shaker</h1>
          </div>
          <button
            onClick={handleThemeToggle}
            className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-150"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-2">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {tab.icon}
              <span className="ml-3">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;