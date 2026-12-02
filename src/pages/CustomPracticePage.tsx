import React from 'react';
import { CustomPracticeView } from '../components/CustomPracticeView';
import { useTypingSession } from '../context/TypingSessionContext';

export const CustomPracticePage: React.FC = () => {
  const { inputMode, setInputMode, saveResult } = useTypingSession();

  return (
    <CustomPracticeView
      onSaveResult={(result) => saveResult(result)}
      inputMode={inputMode}
      onChangeInputMode={setInputMode}
    />
  );
};

export default CustomPracticePage;
