

import React, { useState, useCallback } from 'react';
import { Payment, Student, PaymentMethod } from '../types';
import { geminiService } from '../services/geminiService';
import { UploadIcon } from './Icons';

interface PaymentFormProps {
  students: Student[];
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ students, onAddPayment }) => {
  const [studentId, setStudentId] = useState<string>(students[0]?.id || '');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [transactionReference, setTransactionReference] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [receiptImage, setReceiptImage] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !amount || !date) {
      alert('Please fill in all required fields.');
      return;
    }

    onAddPayment({
      studentId,
      amount: parseFloat(amount),
      date,
      paymentMethod,
      transactionReference,
      description,
    });

    // Reset form
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod(PaymentMethod.CASH);
    setTransactionReference('');
    setDescription('');
    setReceiptImage(null);
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setReceiptImage(event.target.files[0]);
    }
  };

  const handleScanReceipt = useCallback(async () => {
    if (!receiptImage) return;
    setIsScanning(true);
    setScanError('');
    try {
      const extractedData = await geminiService.extractReceiptInfo(receiptImage);
      if (extractedData) {
        if(extractedData.amount) setAmount(extractedData.amount.toString());
        if(extractedData.date) setDate(extractedData.date);
      } else {
        setScanError('Could not extract information. Please enter manually.');
      }
    } catch (error) {
      setScanError('An error occurred during scanning.');
      console.error(error);
    } finally {
      setIsScanning(false);
    }
  }, [receiptImage]);
  
  const inputClasses = "w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  const labelClasses = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  if (students.length === 0) {
    return (
      <div className="max-w-4xl mx-auto text-center bg-white dark:bg-gray-800 p-12 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">No Students Found</h2>
        <p className="mt-4 text-gray-600 dark:text-gray-300">
          You must add at least one student before you can record a payment.
        </p>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Please go to the "Students" tab to add a new student.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Add New Payment</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Receipt Scanner */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
          <h3 className="text-xl font-semibold">AI Receipt Scanner</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Upload a receipt image to auto-fill the amount and date.</p>
          
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <UploadIcon />
              <div className="flex text-sm text-gray-600 dark:text-gray-400">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
          {receiptImage && <p className="text-sm text-center text-gray-500 dark:text-gray-400">Selected: {receiptImage.name}</p>}

          <button
            onClick={handleScanReceipt}
            disabled={!receiptImage || isScanning}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center"
          >
            {isScanning ? 'Scanning...' : 'Scan Receipt'}
          </button>
          {scanError && <p className="text-red-500 text-sm">{scanError}</p>}
        </div>

        {/* Payment Form */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
          <h3 className="text-xl font-semibold">Payment Details</h3>
          <div>
            <label htmlFor="student" className={labelClasses}>Student</label>
            <select id="student" value={studentId} onChange={e => setStudentId(e.target.value)} className={inputClasses}>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.class}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="amount" className={labelClasses}>Amount</label>
            <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)} className={inputClasses} required />
          </div>
          <div>
            <label htmlFor="date" className={labelClasses}>Date</label>
            <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className={inputClasses} required />
          </div>
          <div>
            <label htmlFor="paymentMethod" className={labelClasses}>Payment Method</label>
            <select id="paymentMethod" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className={inputClasses}>
              {Object.values(PaymentMethod).map(method => <option key={method} value={method}>{method}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="transactionReference" className={labelClasses}>Transaction Reference (Optional)</label>
            <input type="text" id="transactionReference" value={transactionReference} onChange={e => setTransactionReference(e.target.value)} className={inputClasses} />
          </div>
          <div>
            <label htmlFor="description" className={labelClasses}>Description / Notes (Optional)</label>
            <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className={inputClasses}></textarea>
          </div>
          <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">Add Payment</button>
        </form>
      </div>
    </div>
  );
};

export default PaymentForm;
