import { getLogCounts, getResultType } from './inspectionHelpers';

export const exportLogsToCSV = (logs) => {
  const headers = [
    'ID',
    'Time',
    'Result_Type',
    'Status',
    'Primary_Class',
    'Verification',
    'Defect_Count',
    'Good_Count',
    'Total_Objects',
    'Confidence',
  ];

  const csvContent = [
    headers.join(','),
    ...logs.map((log) => {
      const { defectCount, goodCount, totalCount } = getLogCounts(log);
      return `${log.id},${log.timestamp},${getResultType(log)},${log.status},${log.details},${log.verification || 'Pending'},${defectCount},${goodCount},${totalCount},${log.confidence}%`;
    }),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'logs.csv';
  link.click();
  URL.revokeObjectURL(url);
};
