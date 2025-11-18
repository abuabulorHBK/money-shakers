import React, { useMemo } from 'react';
import { Payment, Student, Cost } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface DashboardProps {
  payments: Payment[];
  students: Student[];
  costs: Cost[];
}

const Card: React.FC<{ title: string; value: string; subtext?: string; className?: string }> = ({ title, value, subtext, className = '' }) => (
  <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md ${className}`}>
    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
    <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    {subtext && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtext}</p>}
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ payments, students, costs }) => {

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonthIndex = now.getMonth();
    const currentYear = now.getFullYear();
    const todayStr = now.toISOString().split('T')[0];

    let totalIncomeThisMonth = 0;
    let totalCostsThisMonth = 0;
    let totalIncomeThisYear = 0;
    let paymentsToday = 0;
    const monthlyData: { [key: string]: { Income: number; Costs: number } } = {};
    const costByCategory: { [key: string]: number } = {};
    const paymentMethodDistribution: { [key: string]: number } = {};

    payments.forEach(p => {
      const paymentDate = new Date(p.date);
      const paymentMonth = paymentDate.getMonth();
      const paymentYear = paymentDate.getFullYear();
      
      if (paymentYear === currentYear) {
        totalIncomeThisYear += p.amount;
        if (paymentMonth === currentMonthIndex) {
          totalIncomeThisMonth += p.amount;
          paymentMethodDistribution[p.paymentMethod] = (paymentMethodDistribution[p.paymentMethod] || 0) + p.amount;
        }
      }

      if (p.date === todayStr) {
        paymentsToday++;
      }

      if(paymentYear === currentYear) {
        const monthName = paymentDate.toLocaleString('default', { month: 'short' });
        if (!monthlyData[monthName]) monthlyData[monthName] = { Income: 0, Costs: 0 };
        monthlyData[monthName].Income += p.amount;
      }
    });

    costs.forEach(c => {
        const costDate = new Date(c.date);
        if (costDate.getFullYear() === currentYear) {
            if (costDate.getMonth() === currentMonthIndex) {
                totalCostsThisMonth += c.amount;
            }
            const monthName = costDate.toLocaleString('default', { month: 'short' });
            if (!monthlyData[monthName]) monthlyData[monthName] = { Income: 0, Costs: 0 };
            monthlyData[monthName].Costs += c.amount;
            
            // For pie chart
            costByCategory[c.category] = (costByCategory[c.category] || 0) + c.amount;
        }
    });
    
    const netProfitThisMonth = totalIncomeThisMonth - totalCostsThisMonth;
    const totalOutstandingBalance = students.reduce((acc, student) => acc + student.balance, 0);

    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const chartData = monthOrder.map(month => ({
      name: month,
      Income: monthlyData[month]?.Income || 0,
      Costs: monthlyData[month]?.Costs || 0,
    }));
    
    const costPieChartData = Object.keys(costByCategory).map(category => ({
        name: category,
        value: costByCategory[category],
    }));
    
    const paymentMethodPieData = Object.keys(paymentMethodDistribution).map(method => ({
        name: method,
        value: paymentMethodDistribution[method],
    }));

    return {
      totalIncomeThisMonth,
      totalCostsThisMonth,
      netProfitThisMonth,
      totalIncomeThisYear,
      paymentsToday,
      totalOutstandingBalance,
      chartData,
      costPieChartData,
      paymentMethodPieData,
    };
  }, [payments, students, costs]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };
  
  if (payments.length === 0 && students.length === 0 && costs.length === 0) {
    return (
      <div className="text-center bg-white dark:bg-gray-800 p-12 rounded-lg shadow-md">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome to Mone Shaker!</h2>
        <p className="mt-4 text-gray-600 dark:text-gray-300">
          This is your financial dashboard. It looks a little empty right now.
        </p>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Get started by adding your first student in the "Students" tab.
        </p>
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f97316', '#8b5cf6'];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Income This Month" value={formatCurrency(stats.totalIncomeThisMonth)} className="text-green-500"/>
        <Card title="Costs This Month" value={formatCurrency(stats.totalCostsThisMonth)} className="text-yellow-500" />
        <Card title="Net Profit This Month" value={formatCurrency(stats.netProfitThisMonth)} className={stats.netProfitThisMonth >= 0 ? 'text-blue-500' : 'text-red-500'} />
        <Card title="Outstanding Balance" value={formatCurrency(stats.totalOutstandingBalance)} className="text-red-500" />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Overview ({new Date().getFullYear()})</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.2)" />
              <XAxis dataKey="name" tick={{ fill: '#a0aec0' }} />
              <YAxis tickFormatter={val => formatCurrency(val as number)} tick={{ fill: '#a0aec0' }} />
              <Tooltip
                formatter={(value) => formatCurrency(value as number)}
                cursor={{fill: 'rgba(107, 114, 128, 0.1)'}}
                contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '0.5rem' }}
              />
              <Legend />
              <Bar dataKey="Income" fill="#3b82f6" />
              <Bar dataKey="Costs" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Methods (This Month)</h3>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                <PieChart>
                    <Pie
                    data={stats.paymentMethodPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    >
                    {stats.paymentMethodPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value as number)} contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '0.5rem' }}/>
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Cost Breakdown ({new Date().getFullYear()})</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={stats.costPieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                >
                  {stats.costPieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value as number)} contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '0.5rem' }}/>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
