
import React, { useState, useCallback } from 'react';
import { Payment, Student } from '../types';
import { geminiService } from '../services/geminiService';
import { AiIcon } from './Icons';

interface AISummaryProps {
  payments: Payment[];
  students: Student[];
}

const AISummary: React.FC<AISummaryProps> = ({ payments, students }) => {
  const [query, setQuery] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleGenerateSummary = useCallback(async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setError('');
    setSummary('');
    try {
      const result = await geminiService.getFinancialSummary(query, payments, students);
      setSummary(result);
    } catch (err) {
      setError('Failed to generate summary. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query, payments, students]);

  const presetQueries = [
    "Calculate the total revenue from all students over the 4-month period.",
    "How much has Hussein paid in total?",
    "What is the total amount paid by Sian, considering missed weeks?",
    "Calculate the combined total for the 'Two Kids'.",
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Cambridge Tutors AI Calculator</h2>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
        <p className="text-gray-600 dark:text-gray-300">
          Ask a question about the Cambridge Academy Tutors finances. The AI will calculate answers based on its internal dataset.
        </p>
        
        <div className="flex flex-wrap gap-2">
            {presetQueries.map((q, i) => (
                <button key={i} onClick={() => setQuery(q)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-sm rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition">
                    {q}
                </button>
            ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., 'What is the total from Anna and Rian?'"
            className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
          />
          <button
            onClick={handleGenerateSummary}
            disabled={isLoading || !query.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
          >
            <AiIcon /> {isLoading ? 'Calculating...' : 'Calculate'}
          </button>
        </div>
      </div>
      
      {(isLoading || summary || error) && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-3">Calculation Result</h3>
          {isLoading && (
            <div className="flex items-center justify-center p-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="ml-3">AI is calculating...</p>
            </div>
          )}
          {error && <p className="text-red-500">{error}</p>}
          {summary && <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">{summary}</div>}
        </div>
      )}
    </div>
  );
};

export default AISummary;
