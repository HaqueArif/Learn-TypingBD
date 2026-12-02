import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { StatsDashboard } from '../components/StatsDashboard';
import { TypingArea } from '../components/TypingArea';
import { useTypingSession } from '../context/TypingSessionContext';

export const StatsPage: React.FC = () => {
  const { stats, inputMode, setInputMode, saveResult, clearStats } =
    useTypingSession();
  const [troubleDrillText, setTroubleDrillText] = useState<{
    title: string;
    text: string;
  } | null>(null);

  const handlePracticeTroubleKeys = (troubleChars: string[]) => {
    if (troubleChars.length === 0) return;

    const drillChunks: string[] = [];
    troubleChars.forEach((c) => {
      drillChunks.push(`${c} ${c} ${c} ${c}`);
    });
    for (let i = 0; i < troubleChars.length - 1; i++) {
      drillChunks.push(
        `${troubleChars[i]}${troubleChars[i + 1]} ${troubleChars[i + 1]}${troubleChars[i]}`,
      );
    }

    setTroubleDrillText({
      title: `দুর্বল বর্ণ স্পেশাল ড্রিল (${troubleChars.join(', ')})`,
      text: drillChunks.join(' '),
    });
  };

  if (troubleDrillText) {
    return (
      <div className="py-4">
        <div className="max-w-5xl mx-auto px-4 mb-3">
          <button
            onClick={() => setTroubleDrillText(null)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> পরিসংখ্যানে ফিরে যান
          </button>
        </div>

        <TypingArea
          title={troubleDrillText.title}
          targetText={troubleDrillText.text}
          instruction="আপনার দুর্বল বর্ণগুলো বারবার টাইপ করে নির্ভুলতা বাড়ান"
          onComplete={(result) => saveResult(result)}
          inputMode={inputMode}
          onChangeInputMode={setInputMode}
        />
      </div>
    );
  }

  return (
    <StatsDashboard
      stats={stats}
      onClearStats={clearStats}
      onPracticeTroubleKeys={handlePracticeTroubleKeys}
    />
  );
};

export default StatsPage;
