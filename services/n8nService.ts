
import { Payment, Student } from '../types';

// This is a mock service. The live webhook integration has been removed.
const N8N_WEBHOOK_URL = 'REMOVED';

export const n8nService = {
  sendPayment: (payment: Omit<Payment, 'id'>, student: Student) => {
    const payload = {
      student: student.name,
      class: student.class,
      amount: payment.amount,
      date: payment.date,
      payment_method: payment.paymentMethod,
      remaining_balance: student.balance,
    };

    console.log('n8n integration is disabled. Payload would have been:', payload);
    
    // The fetch call to the n8n webhook has been removed.
    
    return Promise.resolve({ success: true, payload });
  },
};
