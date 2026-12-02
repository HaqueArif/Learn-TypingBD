import React from 'react';
import { SpeedTestView } from '../components/SpeedTestView';
import { useTypingSession } from '../context/TypingSessionContext';

export const SpeedTestPage: React.FC = () => {
  const { inputMode, setInputMode, saveResult } = useTypingSession();

  return (
    <SpeedTestView
      onSaveResult={(result) => saveResult(result)}
      inputMode={inputMode}
      onChangeInputMode={setInputMode}
    />
  );
};

export default SpeedTestPage;
