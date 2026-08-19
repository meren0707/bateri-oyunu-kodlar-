import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import { playDrum, unlockAudio, type DrumId } from './audio';
import { PAD_BY_KEY, PADS } from './pads';

type Mode = 'free' | 'memory';
type MemoryPhase = 'idle' | 'watch' | 'repeat' | 'over';

const WATCH_STEP_MS = 620;

export default function App() {
  const [mode, setMode] = useState<Mode>('free');
  const [activePad, setActivePad] = useState<DrumId | null>(null);

  // Memory (Simon-style) game state.
  const [sequence, setSequence] = useState<DrumId[]>([]);
  const [phase, setPhase] = useState<MemoryPhase>('idle');
  const [inputIndex, setInputIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState('Free play — bash away!');

  const activeTimer = useRef<number | null>(null);
  const watchTimers = useRef<number[]>([]);

  const flashPad = useCallback((id: DrumId, duration = 140) => {
    setActivePad(id);
    if (activeTimer.current) window.clearTimeout(activeTimer.current);
    activeTimer.current = window.setTimeout(() => setActivePad(null), duration);
  }, []);

  const trigger = useCallback(
    (id: DrumId) => {
      void unlockAudio();
      playDrum(id);
      flashPad(id);
    },
    [flashPad],
  );

  const clearWatchTimers = useCallback(() => {
    watchTimers.current.forEach((t) => window.clearTimeout(t));
    watchTimers.current = [];
  }, []);

  const playSequence = useCallback(
    (seq: DrumId[]) => {
      clearWatchTimers();
      setPhase('watch');
      setStatus('Watch carefully...');
      seq.forEach((id, i) => {
        const t = window.setTimeout(() => {
          playDrum(id);
          flashPad(id, 380);
          if (i === seq.length - 1) {
            const done = window.setTimeout(() => {
              setPhase('repeat');
              setInputIndex(0);
              setStatus('Your turn! Repeat the beat.');
            }, WATCH_STEP_MS);
            watchTimers.current.push(done);
          }
        }, i * WATCH_STEP_MS);
        watchTimers.current.push(t);
      });
    },
    [clearWatchTimers, flashPad],
  );

  const nextRound = useCallback(
    (prev: DrumId[]) => {
      const addition = PADS[Math.floor(Math.random() * PADS.length)].id;
      const seq = [...prev, addition];
      setSequence(seq);
      setRound(seq.length);
      playSequence(seq);
    },
    [playSequence],
  );

  const startMemory = useCallback(() => {
    void unlockAudio();
    clearWatchTimers();
    setSequence([]);
    setInputIndex(0);
    setRound(0);
    nextRound([]);
  }, [clearWatchTimers, nextRound]);

  const handleMemoryInput = useCallback(
    (id: DrumId) => {
      if (phase !== 'repeat') return;
      trigger(id);
      const expected = sequence[inputIndex];
      if (id !== expected) {
        setPhase('over');
        setBest((b) => Math.max(b, sequence.length - 1));
        setStatus(`Game over! You reached round ${sequence.length}.`);
        return;
      }
      const nextIndex = inputIndex + 1;
      if (nextIndex === sequence.length) {
        setStatus('Nice! Get ready for the next round...');
        const t = window.setTimeout(() => nextRound(sequence), 900);
        watchTimers.current.push(t);
      } else {
        setInputIndex(nextIndex);
      }
    },
    [phase, sequence, inputIndex, trigger, nextRound],
  );

  const handlePad = useCallback(
    (id: DrumId) => {
      if (mode === 'memory') {
        handleMemoryInput(id);
      } else {
        trigger(id);
      }
    },
    [mode, handleMemoryInput, trigger],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const pad = PAD_BY_KEY[e.key.toLowerCase()];
      if (pad) {
        e.preventDefault();
        handlePad(pad.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePad]);

  useEffect(() => () => clearWatchTimers(), [clearWatchTimers]);

  const switchMode = (next: Mode) => {
    clearWatchTimers();
    setMode(next);
    setPhase('idle');
    setSequence([]);
    setRound(0);
    setStatus(
      next === 'memory' ? 'Press Start to play' : 'Free play — bash away!',
    );
  };

  const inputsLocked = mode === 'memory' && (phase === 'watch' || phase === 'idle' || phase === 'over');

  return (
    <div className="app">
      <header className="masthead">
        <h1>
          <span className="logo-dot" aria-hidden="true" />
          Bateri Oyunu
        </h1>
        <p className="tagline">A browser drum kit &amp; rhythm memory game</p>
      </header>

      <nav className="modes" aria-label="Game mode">
        <button
          type="button"
          className={mode === 'free' ? 'mode active' : 'mode'}
          onClick={() => switchMode('free')}
        >
          Free Play
        </button>
        <button
          type="button"
          className={mode === 'memory' ? 'mode active' : 'mode'}
          onClick={() => switchMode('memory')}
        >
          Memory Challenge
        </button>
      </nav>

      {mode === 'memory' && (
        <section className="scoreboard" aria-live="polite">
          <div className="stat">
            <span className="stat-label">Round</span>
            <span className="stat-value">{round}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Best</span>
            <span className="stat-value">{best}</span>
          </div>
          <button
            type="button"
            className="start"
            onClick={startMemory}
            disabled={phase === 'watch'}
          >
            {phase === 'idle' ? 'Start' : 'Restart'}
          </button>
        </section>
      )}

      <p className="status" role="status">
        {status}
      </p>

      <main
        className={`pad-grid${inputsLocked ? ' locked' : ''}`}
        aria-label="Drum pads"
      >
        {PADS.map((pad) => (
          <button
            type="button"
            key={pad.id}
            className={activePad === pad.id ? 'pad active' : 'pad'}
            style={
              {
                '--pad-color': pad.color,
              } as React.CSSProperties
            }
            onClick={() => handlePad(pad.id)}
            data-testid={`pad-${pad.id}`}
          >
            <span className="pad-key">{pad.key.toUpperCase()}</span>
            <span className="pad-label">{pad.label}</span>
          </button>
        ))}
      </main>

      <footer className="hint">
        Tip: use your keyboard keys{' '}
        <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd>{' '}
        <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> to play.
      </footer>
    </div>
  );
}
