import { GoogleGenAI, Type } from "@google/genai";
import { Payment, Student } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. AI features will be disabled. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const geminiService = {
  extractReceiptInfo: async (imageFile: File): Promise<Partial<Payment> | null> => {
    if (!API_KEY) return null;
    try {
      const imagePart = await fileToGenerativePart(imageFile);
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: "Analyze this school fee receipt and extract the payment amount and date. The date should be in YYYY-MM-DD format." },
                imagePart
            ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              amount: {
                type: Type.NUMBER,
                description: 'The total payment amount.',
              },
              date: {
                type: Type.STRING,
                description: 'The date of the payment in YYYY-MM-DD format.',
              },
            },
          },
        },
      });

      const jsonString = response.text.trim();
      const result = JSON.parse(jsonString);
      
      return {
        amount: result.amount || undefined,
        date: result.date || undefined,
      };

    } catch (error) {
      console.error("Error extracting receipt info:", error);
      return null;
    }
  },

  getFinancialSummary: async (query: string, payments: Payment[], students: Student[]): Promise<string> => {
    if (!API_KEY) return "API key is not configured. Please set up your Gemini API key.";
    
    // Create a dynamic context from the app's current state
    const studentDataSummary = students.map(s => `  - Student: ${s.name} (ID: ${s.id}), Class: ${s.class}, Total Fee: ${s.feeTotal}, Paid: ${s.feePaid}, Balance: ${s.balance}`).join('\n');
    const paymentDataSummary = payments.map(p => {
        const studentName = students.find(s => s.id === p.studentId)?.name || 'Unknown';
        return `  - Payment ID: ${p.id}, Student: ${studentName} (ID: ${p.studentId}), Amount: ${p.amount}, Date: ${p.date}, Method: ${p.paymentMethod}`;
    }).join('\n');

    const systemInstruction = `You are a helpful financial assistant for a school management app called 'Mone Shaker'.
Your task is to answer questions based ONLY on the data provided below.
Do not invent or assume any information. All currency is in USD.
If the user asks a question you cannot answer from the data, say so clearly.

Here is the current financial data:

STUDENTS:
${studentDataSummary || 'No student data available.'}

PAYMENTS:
${paymentDataSummary || 'No payment data available.'}
`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query, // The user's question
        config: {
            systemInstruction: systemInstruction,
        }
      });

      return response.text;
    } catch (error) {
      console.error("Error getting financial summary:", error);
      return "An error occurred while generating the summary.";
    }
  },
};
