import React, { useState, useMemo } from 'react';
import { Student, Cost, Payment } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ValuationProjectionProps {
  students: Student[];
  costs: Cost[];
  payments: Payment[];
}

type ProjectionDataRow = {
  month: string;
  Students: number;
  Revenue: number;
  Profit: number;
  ActualRevenue: number | undefined;
  ActualProfit: number | undefined;
  ProjectedRevenue: number | undefined;
  ProjectedProfit: number | undefined;
};

type SortableColumn = 'month' | 'Students' | 'Revenue' | 'Profit';

const Card: React.FC<{ title: string; value: string; subtext?: string; className?: string }> = ({ title, value, subtext, className = '' }) => (
  <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md ${className}`}>
    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
    <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    {subtext && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtext}</p>}
  </div>
);

const Slider: React.FC<{ label: string; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; min?: number; max?: number; step?: number; }> = ({ label, value, onChange, min = 0, max = 100, step = 1 }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}: <span className="font-bold text-blue-600 dark:text-blue-400">{value}%</span></label>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
    />
  </div>
);


const ValuationProjection: React.FC<ValuationProjectionProps> = ({ students, costs, payments }) => {
  const [studentGrowthRate, setStudentGrowthRate] = useState(10); // Annual %
  const [feeIncreaseRate, setFeeIncreaseRate] = useState(5); // Annual %
  const [costGrowthRate, setCostGrowthRate] = useState(3); // Annual %
  const [sortConfig, setSortConfig] = useState<{ key: SortableColumn; direction: 'ascending' | 'descending' } | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  };
  
  const formatPercent = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
  }

  const currentMetrics = useMemo(() => {
    const activeStudents = students.length;
    const currentYear = new Date().getFullYear();
    
    const totalFeeValue = students.reduce((acc, s) => acc + s.feeTotal, 0);
    const totalPaid = students.reduce((acc, s) => acc + s.feePaid, 0);
    const collectionRate = totalFeeValue > 0 ? totalPaid / totalFeeValue : 0;
    
    const totalAnnualCosts = costs.reduce((acc, c) => {
        if (new Date(c.date).getFullYear() === currentYear) {
            return acc + c.amount;
        }
        return acc;
    }, 0);

    return { activeStudents, totalFeeValue, collectionRate, totalAnnualCosts };
  }, [students, costs]);
  
  const monthlyProjectionData: ProjectionDataRow[] = useMemo(() => {
    const now = new Date();
    const currentMonthIndex = now.getMonth();
    const currentYear = now.getFullYear();
    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // 1. Calculate actuals for each month of the current year
    const actualsByMonth: { [key: string]: { revenue: number; costs: number; students: Set<string> } } = {};
    monthOrder.forEach(m => {
        actualsByMonth[m] = { revenue: 0, costs: 0, students: new Set() };
    });

    payments.forEach(p => {
        const pDate = new Date(p.date);
        if (pDate.getFullYear() === currentYear) {
            const monthName = monthOrder[pDate.getMonth()];
            actualsByMonth[monthName].revenue += p.amount;
            actualsByMonth[monthName].students.add(p.studentId);
        }
    });

    costs.forEach(c => {
        const cDate = new Date(c.date);
        if (cDate.getFullYear() === currentYear) {
            const monthName = monthOrder[cDate.getMonth()];
            actualsByMonth[monthName].costs += c.amount;
        }
    });

    // 2. Calculate baseline for projections from most recent actual data
    let lastKnownRevenue = 0;
    let lastKnownCost = 0;
    
    // Find the last month with data to use as a baseline
    for (let i = currentMonthIndex; i >= 0; i--) {
        const monthName = monthOrder[i];
        if (actualsByMonth[monthName].revenue > 0) {
            lastKnownRevenue = actualsByMonth[monthName].revenue;
            lastKnownCost = actualsByMonth[monthName].costs;
            break;
        }
    }
    
    if (lastKnownRevenue === 0) {
      const totalRevenue = Object.values(actualsByMonth).reduce((sum, month) => sum + month.revenue, 0);
      const monthsWithRevenue = Object.values(actualsByMonth).filter(m => m.revenue > 0).length;
      lastKnownRevenue = monthsWithRevenue > 0 ? totalRevenue / monthsWithRevenue : 0;
    }
     if (lastKnownCost === 0) {
      const totalCosts = Object.values(actualsByMonth).reduce((sum, month) => sum + month.costs, 0);
      const monthsWithCosts = Object.values(actualsByMonth).filter(m => m.costs > 0).length;
      lastKnownCost = monthsWithCosts > 0 ? totalCosts / monthsWithCosts : 0;
    }

    // 3. Convert annual growth rates to monthly
    const monthlyStudentGrowthRate = Math.pow(1 + studentGrowthRate / 100, 1/12) - 1;
    const monthlyFeeIncreaseRate = Math.pow(1 + feeIncreaseRate / 100, 1/12) - 1;
    const monthlyCostGrowthRate = Math.pow(1 + costGrowthRate / 100, 1/12) - 1;
    
    // 4. Generate data for chart and table
    const data = monthOrder.map((month, index) => {
      if (index <= currentMonthIndex) {
          const revenue = actualsByMonth[month].revenue;
          const cost = actualsByMonth[month].costs;
          const profit = revenue - cost;
          return {
              month: month,
              Students: actualsByMonth[month].students.size,
              Revenue: revenue,
              Profit: profit,
              ActualRevenue: revenue,
              ActualProfit: profit,
              ProjectedRevenue: (index === currentMonthIndex) ? revenue : undefined,
              ProjectedProfit: (index === currentMonthIndex) ? profit : undefined,
          };
      } else {
          const monthsIntoFuture = index - currentMonthIndex;
          const projectedRevenue = lastKnownRevenue * Math.pow(1 + monthlyFeeIncreaseRate, monthsIntoFuture);
          const projectedCosts = lastKnownCost * Math.pow(1 + monthlyCostGrowthRate, monthsIntoFuture);
          const projectedProfit = projectedRevenue - projectedCosts;
          
          return {
              month: month,
              Students: Math.round(students.length * Math.pow(1 + monthlyStudentGrowthRate, monthsIntoFuture)),
              Revenue: projectedRevenue,
              Profit: projectedProfit,
              ActualRevenue: undefined,
              ActualProfit: undefined,
              ProjectedRevenue: projectedRevenue,
              ProjectedProfit: projectedProfit,
          };
      }
    });
    return data;
  }, [students, costs, payments, studentGrowthRate, feeIncreaseRate, costGrowthRate]);

  const requestSort = (key: SortableColumn) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: SortableColumn) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };

  const sortedProjectionData = useMemo(() => {
    let sortableItems = [...monthlyProjectionData];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (sortConfig.key === 'month') {
          const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const aIndex = monthOrder.indexOf(a.month);
          const bIndex = monthOrder.indexOf(b.month);
          if (aIndex < bIndex) {
            return sortConfig.direction === 'ascending' ? -1 : 1;
          }
          if (aIndex > bIndex) {
            return sortConfig.direction === 'ascending' ? 1 : -1;
          }
          return 0;
        }
        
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
  }, [monthlyProjectionData, sortConfig]);

  const THEAD_CLASSES = "px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none";

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Revenue & Profit Projection</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Active Students" value={currentMetrics.activeStudents.toString()} />
        <Card title="Annual Fee Value" value={formatCurrency(currentMetrics.totalFeeValue)} subtext="Potential Revenue" />
        <Card title="Current Annual Costs" value={formatCurrency(currentMetrics.totalAnnualCosts)} subtext="Based on this year's data" />
        <Card title="Fee Collection Rate" value={formatPercent(currentMetrics.collectionRate)} />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Projection Assumptions (Annual Growth)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Slider label="Annual Student Growth" value={studentGrowthRate} onChange={e => setStudentGrowthRate(Number(e.target.value))} />
          <Slider label="Annual Fee Increase" value={feeIncreaseRate} onChange={e => setFeeIncreaseRate(Number(e.target.value))} />
          <Slider label="Annual Cost Growth" value={costGrowthRate} onChange={e => setCostGrowthRate(Number(e.target.value))} />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">12-Month Financial Forecast</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={monthlyProjectionData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.2)" />
              <XAxis dataKey="month" tick={{ fill: '#a0aec0' }} />
              <YAxis tickFormatter={val => formatCurrency(val as number)} tick={{ fill: '#a0aec0' }} />
              <Tooltip
                formatter={(value) => formatCurrency(value as number)}
                cursor={{stroke: 'rgba(107, 114, 128, 0.5)', strokeWidth: 1}}
                contentStyle={{ backgroundColor: '#2d3748', border: 'none', borderRadius: '0.5rem' }}
              />
              <Legend />
              <Line name="Actual Revenue" type="monotone" dataKey="ActualRevenue" stroke="#3b82f6" strokeWidth={2} dot={{r: 4}} activeDot={{r: 6}} />
              <Line name="Projected Revenue" type="monotone" dataKey="ProjectedRevenue" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" />
              <Line name="Actual Profit" type="monotone" dataKey="ActualProfit" stroke="#10b981" strokeWidth={2} dot={{r: 4}} activeDot={{r: 6}} />
              <Line name="Projected Profit" type="monotone" dataKey="ProjectedProfit" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                    <th className={THEAD_CLASSES} onClick={() => requestSort('month')}>Month {getSortIndicator('month')}</th>
                    <th className={THEAD_CLASSES} onClick={() => requestSort('Students')}>Students {getSortIndicator('Students')}</th>
                    <th className={THEAD_CLASSES} onClick={() => requestSort('Revenue')}>Revenue {getSortIndicator('Revenue')}</th>
                    <th className={THEAD_CLASSES} onClick={() => requestSort('Profit')}>Profit {getSortIndicator('Profit')}</th>
                </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedProjectionData.map(data => (
                    <tr key={data.month}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{data.month}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{data.Students}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 dark:text-green-400 font-semibold">{formatCurrency(data.Revenue)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 dark:text-blue-400 font-semibold">{formatCurrency(data.Profit)}</td>
                    </tr>
                ))}
            </tbody>
          </table>
      </div>
    </div>
  );
};

export default ValuationProjection;