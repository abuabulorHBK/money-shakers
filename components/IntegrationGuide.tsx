import React, { useState, useCallback } from 'react';

const CodeBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-md overflow-x-auto text-sm">
    <code className="whitespace-pre-wrap">{children}</code>
  </pre>
);

const IntegrationGuide: React.FC = () => {
  const [copyButtonText, setCopyButtonText] = useState('Copy Workflow');

  const webhookSchema = `{
  "student": "Alice Johnson",
  "class": "Grade 10A",
  "amount": 1500,
  "date": "2023-10-27",
  "payment_method": "Bank Transfer",
  "remaining_balance": 500
}`;

  const n8nWorkflowDescription = `
1. Start Node
   - Trigger: On app start or schedule

2. Webhook Node ("Listen for New Payments")
   - Method: POST
   - Path: (e.g., /webhook/new-payment)
   - This node receives the JSON payload from the app.

3. Google Sheets Node ("Append to Ledger")
   - Action: Append
   - Spreadsheet: "School Finance Ledger"
   - Sheet: "Payments"
   - Columns (Map data from Webhook):
     A: ={{ $json.body.date }}
     B: ={{ $json.body.student }}
     C: ={{ $json.body.class }}
     D: ={{ $json.body.amount }}
     E: ={{ $json.body.payment_method }}
     F: ={{ $json.body.remaining_balance }}

4. IF Node ("Check if admin email exists")
   - Condition: Check if an admin email is configured.

5. Email Node ("Send Confirmation")
   - To: admin@school.com
   - Subject: New Payment Received: {{ $json.body.student }}
   - Body: A new payment of {{ $json.body.amount }} has been recorded for {{ $json.body.student }}.

6. Schedule Trigger Node ("Weekly Backup")
   - Trigger: Every Friday at 5 PM

7. Google Sheets Node ("Read All Data")
   - Action: Read
   - Spreadsheet: "School Finance Ledger"
   - Sheet: "Payments"
   - Options: Return all data

8. Google Drive Node ("Save Backup")
   - Action: Upload
   - File Name: "finance_backup_{{ new Date().toISOString() }}.json"
   - Data: {{ $json }}
  `;
  
  const n8nWorkflowObject = {
    name: "School Finance Automation",
    nodes: [
      {
        parameters: { path: "your-webhook-path", options: {} },
        id: "528532f8-9343-41e9-97d8-5b128c325872",
        name: "Listen for New Payments",
        type: "n8n-nodes-base.webhook",
        typeVersion: 1,
        position: [860, 300],
      },
      {
        parameters: {
          operation: "append",
          documentId: "YOUR_SPREADSHEET_ID",
          sheetName: "Payments",
          fields: {
            columns: {
              values: [
                { column: "A", expression: "={{ $json.body.date }}" },
                { column: "B", expression: "={{ $json.body.student }}" },
                { column: "C", expression: "={{ $json.body.class }}" },
                { column: "D", expression: "={{ $json.body.amount }}" },
                { column: "E", expression: "={{ $json.body.payment_method }}" },
                { column: "F", expression: "={{ $json.body.remaining_balance }}" },
              ],
            },
          },
          options: {},
        },
        id: "7bf24c58-45e0-49b0-96f3-e51c6c5b9dfd",
        name: "Append to Ledger",
        type: "n8n-nodes-base.googleSheets",
        typeVersion: 3,
        position: [1100, 300],
        credentials: { googleSheetsOAuth2Api: { id: "YOUR_GOOGLE_CREDENTIAL_ID", name: "Google Sheets account" } },
      },
      {
        parameters: { conditions: { string: [{ value1: "admin@school.com", operation: "isNotEmpty" }] } },
        id: "8c6b71bf-9b98-4221-8255-a0c3098f98ec",
        name: "Check for Admin Email",
        type: "n8n-nodes-base.if",
        typeVersion: 1,
        position: [1320, 300],
      },
      {
        parameters: {
          to: "admin@school.com",
          subject: "New Payment Received: {{ $json.body.student }}",
          text: "A new payment of ${{ $json.body.amount }} has been recorded for {{ $json.body.student }} (Class: {{ $json.body.class }}).\n\nDate: {{ $json.body.date }}\nPayment Method: {{ $json.body.payment_method }}\nRemaining Balance: ${{ $json.body.remaining_balance }}",
          options: {},
        },
        id: "1e149c4f-c0c1-4603-9e66-608a0ab6e522",
        name: "Send Confirmation Email",
        type: "n8n-nodes-base.sendEmail",
        typeVersion: 2,
        position: [1540, 200],
        credentials: { smtp: { id: "YOUR_SMTP_CREDENTIAL_ID", name: "SMTP account" } },
      },
      {
        parameters: { rule: { mode: "cron", cronExpression: "0 17 * * 5" } },
        id: "7a3a60a9-1a77-48f8-b3d5-e555e76a6b8c",
        name: "Weekly Backup Trigger",
        type: "n8n-nodes-base.scheduleTrigger",
        typeVersion: 1.1,
        position: [860, 640],
      },
      {
        parameters: {
          operation: "read",
          documentId: "YOUR_SPREADSHEET_ID",
          sheetName: "Payments",
          options: { returnAll: true },
        },
        id: "d0e1b6f0-0a5d-4581-9b16-cd34c6792da0",
        name: "Read All Data",
        type: "n8n-nodes-base.googleSheets",
        typeVersion: 3,
        position: [1100, 640],
        credentials: { googleSheetsOAuth2Api: { id: "YOUR_GOOGLE_CREDENTIAL_ID", name: "Google Sheets account" } },
      },
      {
        parameters: {
          fileName: "={{ 'finance_backup_' + $now.toFormat('yyyy-MM-dd') + '.json' }}",
          data: "={{ JSON.stringify($input.all()) }}",
          options: {},
        },
        id: "50c8e227-d0e8-4670-85f0-5d660e1d1d86",
        name: "Save Backup to Drive",
        type: "n8n-nodes-base.googleDrive",
        typeVersion: 2,
        position: [1320, 640],
        credentials: { googleDriveOAuth2Api: { id: "YOUR_GOOGLE_CREDENTIAL_ID", name: "Google Drive account" } },
      },
    ],
    connections: {
      "Listen for New Payments": { main: [[{ node: "Append to Ledger", type: "main", index: 0 }]] },
      "Append to Ledger": { main: [[{ node: "Check for Admin Email", type: "main", index: 0 }]] },
      "Check for Admin Email": { main: [[{ node: "Send Confirmation Email", type: "main", index: 0 }]] },
      "Weekly Backup Trigger": { main: [[{ node: "Read All Data", type: "main", index: 0 }]] },
      "Read All Data": { main: [[{ node: "Save Backup to Drive", type: "main", index: 0 }]] },
    },
  };
  
  const n8nWorkflowJson = JSON.stringify(n8nWorkflowObject, null, 2);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(n8nWorkflowJson);
    setCopyButtonText('Copied!');
    setTimeout(() => {
      setCopyButtonText('Copy Workflow');
    }, 2000);
  }, [n8nWorkflowJson]);


  return (
    <div className="max-w-4xl mx-auto space-y-8 text-gray-700 dark:text-gray-300">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Integration Guide: n8n & Google Sheets</h2>

      <section>
        <h3 className="text-2xl font-semibold mb-3 text-gray-800 dark:text-gray-100">1. System Architecture</h3>
        <p>The application follows a simple, robust architecture:</p>
        <CodeBlock>
          {`[Frontend App (React)] ---> [n8n Webhook] ---> [Google Sheets] & [Admin Notification]
                                            |
                                            +---> (Weekly) ---> [Google Drive Backup]`}
        </CodeBlock>
      </section>

      <section>
        <h3 className="text-2xl font-semibold mb-3 text-gray-800 dark:text-gray-100">2. n8n Webhook Integration</h3>
        <p>When a new payment is added in the app, it sends a POST request to an n8n webhook. This triggers your automation workflow.</p>
        <h4 className="text-xl font-medium mt-4 mb-2">Webhook JSON Payload Schema:</h4>
        <CodeBlock>{webhookSchema}</CodeBlock>
      </section>

      <section>
        <h3 className="text-2xl font-semibold mb-3 text-gray-800 dark:text-gray-100">3. Google Sheets Setup</h3>
        <p>Create a Google Sheet named "School Finance Ledger" with a sheet (tab) named "Payments".</p>
        <h4 className="text-xl font-medium mt-4 mb-2">Column Structure:</h4>
        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="p-2 font-medium">Column A</th>
                <th className="p-2 font-medium">Column B</th>
                <th className="p-2 font-medium">Column C</th>
                <th className="p-2 font-medium">Column D</th>
                <th className="p-2 font-medium">Column E</th>
                <th className="p-2 font-medium">Column F</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border-t dark:border-gray-700">Date</td>
                <td className="p-2 border-t dark:border-gray-700">Student Name</td>
                <td className="p-2 border-t dark:border-gray-700">Class</td>
                <td className="p-2 border-t dark:border-gray-700">Amount</td>
                <td className="p-2 border-t dark:border-gray-700">Payment Method</td>
                <td className="p-2 border-t dark:border-gray-700">Remaining Balance</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      
      <section>
        <h3 className="text-2xl font-semibold mb-3 text-gray-800 dark:text-gray-100">4. n8n Workflow Structure</h3>
        <p>Here is the logical structure for the n8n workflow, including nodes and connections.</p>
        <CodeBlock>{n8nWorkflowDescription}</CodeBlock>
      </section>

      <section>
        <h3 className="text-2xl font-semibold mb-3 text-gray-800 dark:text-gray-100">5. Importable n8n Workflow</h3>
        <p>Copy the JSON code below. In your n8n canvas, go to <span className="font-mono bg-gray-200 dark:bg-gray-700 p-1 rounded">File &gt; Import from Clipboard</span> to instantly set up the entire workflow. You will need to configure your own credentials and spreadsheet IDs.</p>
        <div className="relative">
          <button
            onClick={handleCopy}
            className="absolute top-2 right-2 px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 transition-all"
          >
            {copyButtonText}
          </button>
          <CodeBlock>{n8nWorkflowJson}</CodeBlock>
        </div>
      </section>
    </div>
  );
};

export default IntegrationGuide;