import React, { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { Play, Pause, RotateCcw, Save, BookOpen, Dumbbell, Clock, Heart } from 'lucide-react';
import { usePopup } from '@/context/PopupContext';

const TimerControl = () => {
  const { 
    activeTimer, 
    startTimer, 
    pauseTimer, 
    resumeTimer, 
    resetTimer, 
    logActivity,
    getXpForActivity,
    getHpForWastedTime,
    getHpForRecovery,
  } = useGame();
  
  const { 
    showXpChangePopup, 
    showHpChangePopup, 
    showInfoPopup, 
    showErrorPopup 
  } = usePopup();
  
  const [activeCategory, setActiveCategory] = useState<'intellectual' | 'physical' | 'distractions' | 'recovery'>(activeTimer.type ?? 'intellectual');
  const [manualMinutes, setManualMinutes] = useState<string>('');
  const [isHighQuality, setIsHighQuality] = useState<boolean>(false);
  const elapsedSeconds = () => Math.floor((activeTimer.elapsedTime +
    (activeTimer.isRunning && activeTimer.startTime ? Date.now() - activeTimer.startTime : 0)) / 1000);
  const [displayTime, setDisplayTime] = useState(elapsedSeconds);
  
  // Update the display time every 100ms when the timer is running
  useEffect(() => {
    let intervalId: number | null = null;
    
    if (activeTimer.isRunning && activeTimer.startTime) {
      intervalId = window.setInterval(() => {
        const now = Date.now();
        const elapsed = activeTimer.elapsedTime + (now - activeTimer.startTime);
        // Convert to seconds for display
        setDisplayTime(Math.floor(elapsed / 1000));
      }, 100);
    } else {
      // When not running, just show the stored elapsed time
      setDisplayTime(Math.floor(activeTimer.elapsedTime / 1000));
    }
    
    return () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  }, [activeTimer.isRunning, activeTimer.startTime, activeTimer.elapsedTime]);
  
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    const format = (num: number) => num.toString().padStart(2, '0');
    
    if (hours > 0) {
      return `${format(hours)}:${format(minutes)}:${format(remainingSeconds)}`;
    } else {
      return `${format(minutes)}:${format(remainingSeconds)}`;
    }
  };
  
  const saveSession = (type: typeof activeCategory, minutes: number) => {
    logActivity(type, minutes, isHighQuality);
    if (minutes > 720) return; // Await the long-session confirmation.
    const reason = type + ' activity (' + minutes + ' min)';
    if (type === 'intellectual' || type === 'physical') {
      showXpChangePopup(getXpForActivity(minutes, isHighQuality), reason);
    } else {
      const change = type === 'distractions' ? -getHpForWastedTime(minutes) : getHpForRecovery(minutes);
      if (change) showHpChangePopup(change, reason);
      else showInfoPopup('Session saved', { description: reason });
    }
  };

  const started = activeTimer.isRunning || activeTimer.elapsedTime > 0;

  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers
    if (value === '' || /^\d+$/.test(value)) {
      setManualMinutes(value);
    }
  };
  
  const handleLogSession = () => {
    const minutesToLog = !started && manualMinutes
      ? Number(manualMinutes)
      : started
        ? Math.max(1, Math.round(elapsedSeconds() / 60))
        : 0;

    if (!Number.isSafeInteger(minutesToLog) || minutesToLog < 1) {
      showErrorPopup("Enter at least one minute or start the timer.");
      return;
    }

    saveSession(activeCategory, minutesToLog);

    // Reset manual input and high quality flag
    setManualMinutes('');
    setIsHighQuality(false);
    
    // Reset the timer after logging
    resetTimer();
  };
  
  const categories = [
    { type: 'intellectual', label: 'Intellectual', icon: BookOpen, reward: '+1 XP / min' },
    { type: 'physical', label: 'Physical', icon: Dumbbell, reward: '+1 XP / min' },
    { type: 'distractions', label: 'Distractions', icon: Clock, reward: '-1 HP / 5 min' },
    { type: 'recovery', label: 'Recovery', icon: Heart, reward: '+2 HP / min' },
  ] as const;

  return (
    <section className="cyber-panel p-5 font-sans">
      <div className="grid grid-cols-2 gap-2">
        {categories.map(({type, label, icon: Icon, reward}) => (
          <button key={type} disabled={started} aria-pressed={activeCategory === type}
            onClick={() => {
              setActiveCategory(type);
              if (type === 'recovery' || type === 'distractions') setIsHighQuality(false);
            }}
            className="rounded-xl border border-slate-700 p-3 text-sm text-slate-200 aria-pressed:border-cyan-300 aria-pressed:bg-cyan-300/10 aria-pressed:text-cyan-200 enabled:hover:border-cyan-300">
            <Icon className="mx-auto mb-1" size={19} />
            {label}
            <span className="block text-xs text-slate-400">{reward}</span>
          </button>
        ))}
      </div>
      <div className="my-5 text-center">
        <output className="font-mono text-4xl tabular-nums text-white" role="timer">{formatTime(displayTime)}</output>
        <div className="mt-4 flex justify-center gap-3">
          <button disabled={Boolean(manualMinutes)}
            onClick={() => activeTimer.isRunning ? pauseTimer() : started ? resumeTimer() : startTimer(activeCategory)}
            className="flex items-center gap-2 rounded-xl bg-cyan-200 px-5 py-3 font-semibold text-slate-950 disabled:opacity-50">
            {activeTimer.isRunning ? <Pause size={16} /> : <Play size={16} />}
            {activeTimer.isRunning ? 'Pause' : started ? 'Resume' : 'Start timer'}
          </button>
          {started && <button onClick={resetTimer} className="flex items-center gap-2 p-2 text-slate-300">
            <RotateCcw size={16} /> Reset
          </button>}
        </div>
      </div>
      <div className="space-y-4 border-t border-slate-700 pt-4 text-sm">
        {started ? <p className="text-slate-300">Log or reset this session to switch activities.</p> :
          <label className="block text-slate-300">Or enter time manually (minutes)
            <input inputMode="numeric" type="text" value={manualMinutes} onChange={handleManualInputChange}
              placeholder="e.g. 30" className="cyber-input mt-2" />
          </label>}
        {(activeCategory === 'intellectual' || activeCategory === 'physical') && (
          <label className="flex items-center gap-2 text-slate-300">
            <input type="checkbox" checked={isHighQuality} onChange={() => setIsHighQuality(!isHighQuality)} />
            High-quality session (+50% base XP)
          </label>
        )}
        <button onClick={handleLogSession} className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-cyan-300/10 py-3 font-semibold text-cyan-200 hover:bg-cyan-300/20">
          <Save size={16} /> Log Session
        </button>
      </div>
    </section>
  );
};

export default TimerControl;
