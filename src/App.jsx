import React, { useRef, useState } from 'react';
import { API_BASE_URL, RESULT_META } from './constants/inspection';
import { getResultType, groupDetectionsForLabels, splitDetections } from './utils/inspectionHelpers';
import { exportLogsToCSV } from './utils/csvExport';
import { downloadComponentLabelSheet } from './utils/labelSheetGenerator';
import { useBoardFrame } from './hooks/useBoardFrame';
import HeaderBar from './components/HeaderBar';
import InspectionMonitor from './components/InspectionMonitor';
import ControlDeck from './components/ControlDeck';
import InspectionResultCard from './components/InspectionResultCard';
import StatsStrip from './components/StatsStrip';
import LogsPanel from './components/LogsPanel';
import ToastNotification from './components/ToastNotification';

const App = () => {
  const [systemState, setSystemState] = useState('idle');
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentResult, setCurrentResult] = useState(null);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, passed: 0, defective: 0, unknown: 0 });
  const [notification, setNotification] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState(null);

  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const {
    boardFrameRef,
    boardImageRef,
    boardFrame,
    updateBoardFrame,
  } = useBoardFrame(selectedImage, currentResult);

  const inspectedBoards = stats.passed + stats.defective;
  const defectRate = inspectedBoards > 0 ? ((stats.defective / inspectedBoards) * 100).toFixed(1) : '0.0';

  const { allDetections, defectDetections, goodDetections } = splitDetections(currentResult);
  const labelGroups = currentResult ? groupDetectionsForLabels(allDetections, currentResult) : [];
  const resultType = getResultType(currentResult);
  const resultMeta = resultType ? (RESULT_META[resultType] || RESULT_META.error) : null;

  const showNotification = (msg) => {
    setNotification(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setNotification(null), 2800);
  };

  const processResult = (resultData) => {
    setCurrentResult(resultData);
    setSystemState('result');

    const type = getResultType(resultData);
    const isGood = type === 'good';
    const isDefective = type === 'defective' || type === 'mixed';
    const isUnknown = type === 'unknown';

    setStats((prev) => ({
      total: prev.total + 1,
      passed: isGood ? prev.passed + 1 : prev.passed,
      defective: isDefective ? prev.defective + 1 : prev.defective,
      unknown: isUnknown ? prev.unknown + 1 : prev.unknown,
    }));

    setLogs((prev) => [resultData, ...prev]);
    const summaryText = isUnknown
      ? 'Inspection Complete: No Board Detected'
      : `Inspection Complete: ${resultData.status} (${resultData.confidence}%)`;
    showNotification(summaryText);
  };

  const startAnalysis = async (imageUrl, file) => {
    setSystemState('capturing');
    showNotification('Sensor Triggered. Capturing Image...');

    setTimeout(async () => {
      setSystemState('analyzing');
      showNotification('Sending to Neural Engine (best.pt)...');

      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) throw new Error('Backend connection failed');

        const resultData = await response.json();
        resultData.imageUrl = imageUrl;
        processResult(resultData);
      } catch (error) {
        console.error(error);
        setSystemState('idle');
        showNotification('Backend Error: Check Console');
      }
    }, 1400);
  };

  const handleSensorTrigger = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setVerificationStatus(null);
    const imageUrl = URL.createObjectURL(file);
    setSelectedImage(imageUrl);
    startAnalysis(imageUrl, file);
  };

  const handleReset = () => {
    setSystemState('idle');
    setSelectedImage(null);
    setCurrentResult(null);
    setVerificationStatus(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    showNotification('System Reset. Sensor Active.');
  };

  const handleVerification = (isCorrect) => {
    const status = isCorrect ? 'Correct' : 'Incorrect';
    setVerificationStatus(isCorrect ? 'correct' : 'incorrect');

    if (currentResult) {
      setLogs((prevLogs) =>
        prevLogs.map((log) =>
          log.id === currentResult.id
            ? { ...log, verification: status }
            : log,
        ),
      );
    }

    showNotification(isCorrect ? 'Verified: Correct - Log Updated' : 'Flagged: Model Error - Log Updated');
  };

  const handleExportCSV = () => {
    if (logs.length === 0) {
      showNotification('No data to export.');
      return;
    }

    exportLogsToCSV(logs);
  };

  const handleDownloadLabel = () => {
    if (!currentResult) return;

    const labelCount = downloadComponentLabelSheet({
      currentResult,
      resultMeta,
      labelGroups,
      allDetections,
    });

    showNotification(
      labelCount > 1
        ? `Downloaded label sheet (${labelCount} component labels)`
        : 'Downloaded inspection label',
    );
  };

  return (
    <div className="flex min-h-screen flex-col p-3 text-slate-100 sm:p-4 lg:p-5 xl:h-screen xl:overflow-hidden">
      <HeaderBar systemState={systemState} />

      <main className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 xl:grid-cols-12 xl:gap-4">
        <section className="flex min-h-0 flex-col xl:col-span-8">
          <InspectionMonitor
            boardFrameRef={boardFrameRef}
            boardImageRef={boardImageRef}
            boardFrame={boardFrame}
            updateBoardFrame={updateBoardFrame}
            selectedImage={selectedImage}
            systemState={systemState}
            detections={allDetections}
            currentResult={currentResult}
            resultType={resultType}
            resultMeta={resultMeta}
          />

          <ControlDeck
            fileInputRef={fileInputRef}
            onSensorTrigger={handleSensorTrigger}
            onReset={handleReset}
            onDownloadLabel={handleDownloadLabel}
            systemState={systemState}
            detectionCount={labelGroups.length}
          />
        </section>

        <section className="flex min-h-0 flex-col gap-3 xl:col-span-4">
          <InspectionResultCard
            currentResult={currentResult}
            resultType={resultType}
            resultMeta={resultMeta}
            defectDetections={defectDetections}
            goodDetections={goodDetections}
            verificationStatus={verificationStatus}
            onVerify={handleVerification}
          />

          <StatsStrip stats={stats} defectRate={defectRate} />

          <LogsPanel logs={logs} onExportCSV={handleExportCSV} />
        </section>
      </main>

      <ToastNotification message={notification} />
    </div>
  );
};

export default App;
