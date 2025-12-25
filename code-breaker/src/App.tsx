import { useState, useEffect } from 'react';
import { CipherDial } from './components/CipherDial';
import { FluteGuide } from './components/FluteGuide';
import { PigpenKey } from './components/PigpenKey';
import NeoRetroScene from './components/NeoRetroScene';
import WellCutscene from './components/WellCutscene';
import LoadingScreen from './components/LoadingScreen';

// Configuration
const SECRET_WORD = "WELL";
const SHIFT = 3;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Utils
function encrypt(word: string, shift: number) {
  let result = "";
  for (let i = 0; i < word.length; i++) {
    let char = word[i].toUpperCase();
    let index = ALPHABET.indexOf(char);
    if (index !== -1) {
      let newIndex = (index + shift) % 26;
      result += ALPHABET[newIndex];
    }
  }
  return result;
}

const TARGET_CIPHER = encrypt(SECRET_WORD, SHIFT); // IRXU

type Direction = 'UP' | 'RIGHT' | 'DOWN' | 'LEFT';
const DIRECTIONS: Direction[] = ['UP', 'RIGHT', 'DOWN', 'LEFT'];

interface EggData {
  id: number;
  rotation: number;
  symbols: string[]; // [Top, Right, Bottom, Left]
  correctIndex: number;
  guideDirection: Direction;
  visibleTheme: 'light' | 'dark';
}

function getRandomLetter(exclude: string) {
  let char = '';
  do {
    char = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  } while (char === exclude);
  return char;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  // State Machine for Intro: 'intro' -> 'loading' -> 'game'
  const [appState, setAppState] = useState<'intro' | 'loading' | 'game'>('intro');

  const [retroActive, setRetroActive] = useState(false);
  const [retroUnlocked, setRetroUnlocked] = useState(false);
  const [textVisible, setTextVisible] = useState(true);
  const [inputSequence, setInputSequence] = useState<Direction[]>([]);

  // Toggle Theme Class on Body
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') root.classList.add('theme-light');
    else root.classList.remove('theme-light');
  }, [theme]);

  // Handle Intro Completion
  const handleIntroComplete = () => {
    setAppState('loading');
    // Timer removed: Waiting for user click
  };

  const handleLoadingClick = () => {
    setAppState('game');
  };

  const [eggs, setEggs] = useState<EggData[]>(() => {
    // 2 Eggs for Dark, 2 Eggs for Light (Fixed distribution for consistency)
    const themes: ('dark' | 'light')[] = ['dark', 'light', 'dark', 'light'];

    return TARGET_CIPHER.split('').map((targetChar, index) => {
      const correctIndex = Math.floor(Math.random() * 4);
      const direction = DIRECTIONS[correctIndex];
      const symbols = new Array(4).fill(null).map((_, i) => {
        if (i === correctIndex) return targetChar;
        return getRandomLetter(targetChar);
      });
      const initialRotation = Math.floor(Math.random() * 4) * 90;

      return {
        id: index,
        rotation: initialRotation,
        symbols,
        correctIndex,
        guideDirection: direction,
        visibleTheme: themes[index],
      };
    });
  });

  // Secret Code Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (appState !== 'game') return;
      if (retroUnlocked) return;

      const keyMap: Record<string, Direction> = {
        'ArrowUp': 'UP',
        'ArrowRight': 'RIGHT',
        'ArrowDown': 'DOWN',
        'ArrowLeft': 'LEFT'
      };

      if (!keyMap[e.key]) return;

      const direction = keyMap[e.key];

      setInputSequence(prev => {
        const newSeq = [...prev, direction].slice(-4);

        const targetSeq = eggs.map(egg => egg.guideDirection);

        if (newSeq.length === 4 && JSON.stringify(newSeq) === JSON.stringify(targetSeq)) {
          setRetroUnlocked(true);
          setRetroActive(true);
          return [];
        }
        return newSeq;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [eggs, retroUnlocked, appState]);

  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [decodedText, setDecodedText] = useState("");

  const [riddleStep, setRiddleStep] = useState<0 | 1 | 2>(0); // 0: Decrypted, 1: Theme Question, 2: Final Victory
  const [riddleInput, setRiddleInput] = useState("");
  const [riddleError, setRiddleError] = useState("");

  const handleRiddleSubmit = () => {
    const input = riddleInput.trim().toUpperCase();

    if (riddleStep === 0) {
      if (input === 'WELL') {
        setRiddleStep(1);
        setRiddleInput("");
        setRiddleError("");
      } else {
        setRiddleError("T'abuses un peu non ?");
      }
    } else if (riddleStep === 1) {
      if (input === 'ANIMAL WELL') {
        setRiddleStep(2);
        setRiddleError("");
      } else {
        setRiddleError("T'abuses un peu non ?");
      }
    }
  };

  const handleRiddleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleRiddleSubmit();
  };

  const rotateEgg = (id: number) => {
    setEggs(prev => prev.map(egg => {
      if (egg.id !== id) return egg;
      return { ...egg, rotation: egg.rotation + 90 };
    }));
    setStatus('IDLE');
    setDecodedText("");
    setRiddleStep(0); // Reset riddle on rotate
    setRiddleInput("");
    setRiddleError("");
  };

  const checkCode = () => {
    const currentCode = eggs.map(egg => {
      const r = (egg.rotation % 360);
      let topIndex = 0;
      if (r === 90) topIndex = 3;
      if (r === 180) topIndex = 2;
      if (r === 270) topIndex = 1;
      return egg.symbols[topIndex];
    }).join("");

    if (currentCode === TARGET_CIPHER) {
      setStatus('SUCCESS');
      setDecodedText(currentCode);
    } else {
      setStatus('ERROR');
      setDecodedText(currentCode);
    }
  };

  if (appState === 'intro') {
    return <WellCutscene onComplete={handleIntroComplete} />;
  }

  if (appState === 'loading') {
    return <LoadingScreen onComplete={handleLoadingClick} />;
  }

  return (
    <div className={`min-h-screen w-full flex flex-col items-center py-8 px-4 relative font-vt323 select-none transition-colors duration-500 overflow-hidden ${!retroActive && 'crt'}`}>

      {/* BACKGROUND LAYER */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${retroActive ? 'opacity-100' : 'opacity-0 pointer-events-none'} ${!textVisible ? 'z-20' : 'z-0'}`}>
        <NeoRetroScene theme={theme} active={retroActive} />
        {/* Optional Overlay to ensure text readability if needed */}
        <div className={`absolute inset-0 pointer-events-none transition-colors duration-500 ${theme === 'dark' ? 'bg-black/40' : 'bg-white/60'}`}></div>
      </div>

      {/* TOGGLE BUTTON - GLOBAL Z-INDEX */}
      <button
        onClick={() => setTextVisible(prev => !prev)}
        className="fixed top-4 right-4 border border-neon px-6 py-2 uppercase tracking-widest hover:bg-neon hover:text-bg-dark transition-all text-sm cursor-pointer bg-black/60 backdrop-blur-md text-neon z-50 rounded shadow-lg"
      >
        {textVisible ? 'HIDE UI' : 'SHOW UI'}
      </button>

      {/* FOREGROUND CONTENT */}
      <div className="relative z-10 w-full flex flex-col items-center">

        {/* HEADER CONTROLS (Hidden when TextInvisible) */}
        <header className={`mb-8 text-center flex flex-col items-center gap-4 transition-all duration-700 ${textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8 pointer-events-none'}`}>
          <div>
            <h1 className="text-5xl md:text-7xl tracking-[0.2em] text-neon text-shadow-neon border-b-2 border-neon/50 pb-2 inline-block bg-black/50 backdrop-blur-sm p-4 rounded-xl">
              {theme === 'dark' ? 'LOWER ZONE' : 'UPPER ZONE'}
            </h1>
          </div>

          <div className="flex gap-4 items-center">
            <div className="flex gap-4">
              <button
                onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                className="border border-neon px-6 py-2 uppercase tracking-widest hover:bg-neon hover:text-bg-dark transition-all text-sm cursor-pointer bg-black/60 backdrop-blur-md text-neon"
              >
                SWITCH REALITY ({theme === 'dark' ? 'NIGHT' : 'DAY'})
              </button>
            </div>

            {/* Retro button */}
            <div className="flex gap-4">
              {retroUnlocked && (
                <button
                  onClick={() => setRetroActive(prev => !prev)}
                  className="border border-neon-red px-6 py-2 uppercase tracking-widest hover:bg-neon-red hover:text-white transition-all text-sm cursor-pointer bg-black/60 backdrop-blur-md text-neon-red animate-pulse"
                >
                  {retroActive ? 'DISABLE BACKGROUND' : 'ACTIVATE BACKGROUND'}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* MAIN GAME CONTENT - HIDDEN WHEN textVisible IS FALSE */}
        <div className={`w-full flex flex-col items-center transition-all duration-700 ease-in-out ${textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20 pointer-events-none blur-sm'}`}>

          <div className="flex flex-wrap gap-12 justify-center mb-16 max-w-5xl">
            {eggs.map((egg) => (
              <div key={egg.id} className="flex flex-col items-center relative">
                <CipherDial
                  {...egg}
                  onRotate={() => rotateEgg(egg.id)}
                />

                <div
                  className={`absolute pointer-events-none transition-all duration-500 
                        ${egg.visibleTheme === theme ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}
                      `}
                  style={{
                    bottom: '-60px',
                    transform: `translateX(${egg.id % 2 === 0 ? '-20px' : '20px'})`
                  }}
                >
                  <FluteGuide direction={egg.guideDirection} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-6 items-center w-full max-w-md">
            <button
              onClick={checkCode}
              className="w-full bg-neon text-bg-dark border-2 border-transparent py-4 text-2xl font-bold hover:bg-white hover:text-black hover:border-white transition-all shadow-[0_0_20px_rgba(51,255,0,0.5)] uppercase tracking-[0.2em]"
            >
              INITIATE DECRYPTION
            </button>
          </div>

          <div className={`mt-12 w-full max-w-2xl px-4 transition-all duration-500 transform ${status !== 'IDLE' ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>

            {status === 'SUCCESS' && (
              <div className="border-2 border-neon p-8 bg-black/80 relative overflow-hidden text-center shadow-[0_0_50px_rgba(51,255,0,0.2)]">
                <div className="absolute top-0 left-0 w-full h-1 bg-neon animate-[pulse_2s_infinite]"></div>

                <div className="text-4xl md:text-6xl tracking-[0.5em] mb-8 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
                  {decodedText.split('').join(' ')}
                </div>

                <div className="border-t border-neon/30 pt-6 space-y-4">
                  <p className="text-neon-red text-2xl animate-pulse font-bold tracking-widest">⚠ QUE VEUT DIRE CE MOT ⚠</p>

                  <p className="text-xl text-yellow-400">
                    "REMISE EN QUESTION IMMEDIATE..."
                  </p>

                  <div className="py-2">
                    <p className="text-white/80 text-lg mb-2">PROTOCOLE REQUIS:</p>
                    <p className="text-3xl text-neon font-bold">Ecoute le Lapin Blanc</p>

                    {/* RIDDLE INPUT STAGE 1 */}
                    <div className="mt-6 flex flex-col items-center gap-2">
                      <input
                        type="text"
                        value={riddleInput}
                        onChange={(e) => { setRiddleInput(e.target.value); setRiddleError(""); }}
                        onKeyDown={handleRiddleKeyDown}
                        placeholder="..."
                        className="bg-black/50 border border-neon text-neon text-center px-4 py-2 uppercase tracking-widest outline-none focus:bg-neon/10 focus:shadow-[0_0_15px_rgba(0,255,204,0.3)] transition-all w-64"
                        autoFocus
                      />
                      <button
                        onClick={handleRiddleSubmit}
                        className="text-sm bg-neon text-black px-4 py-1 uppercase font-bold hover:bg-white transition-colors"
                      >
                        CONFIRMER
                      </button>
                      {riddleError && (
                        <p className="text-red-500 animate-shake mt-2 font-bold">{riddleError}</p>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            )}

            {status === 'ERROR' && (
              <div className="border-2 border-neon-red p-6 bg-black/90 text-neon-red text-center animate-shake rounded-lg">
                <p className="text-2xl font-bold tracking-widest">ACCESS DENIED</p>
                <p className="text-sm mt-2 opacity-80">INCORRECT SEQUENCE</p>
              </div>
            )}
          </div>

          <div className="mt-16 w-full max-w-4xl mx-auto opacity-70 hover:opacity-100 transition-opacity p-4">
            <PigpenKey />
          </div>
        </div>

      </div>

      {/* MODAL / POPUP FOR RIDDLE STEP 1 & 2 */}
      {riddleStep > 0 && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-black border-2 border-neon p-8 max-w-lg w-full text-center relative shadow-[0_0_50px_rgba(0,255,204,0.3)]">

            {riddleStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-3xl text-neon font-bold tracking-wider">QUESTION FINALE</h2>
                <p className="text-white text-xl">Quel est le thème de l'énigme ?</p>

                <div className="flex flex-col items-center gap-4 mt-4">
                  <input
                    type="text"
                    value={riddleInput}
                    onChange={(e) => { setRiddleInput(e.target.value); setRiddleError(""); }}
                    onKeyDown={handleRiddleKeyDown}
                    placeholder="THEME..."
                    className="bg-black border border-white text-white text-center px-4 py-3 text-xl uppercase tracking-widest outline-none focus:border-neon focus:shadow-[0_0_15px_rgba(255,255,255,0.3)] transition-all w-full"
                    autoFocus
                  />
                  <button
                    onClick={handleRiddleSubmit}
                    className="w-full bg-neon text-black py-3 uppercase font-bold tracking-widest hover:bg-white transition-all shadow-lg"
                  >
                    VALIDER
                  </button>
                  {riddleError && (
                    <p className="text-red-500 text-lg font-bold animate-pulse">{riddleError}</p>
                  )}
                </div>
              </div>
            )}

            {riddleStep === 2 && (
              <div className="space-y-8 animate-in zoom-in duration-500">
                <div className="text-6xl mb-4">🐰</div>
                <h2 className="text-4xl text-neon font-bold tracking-[0.2em] text-shadow-neon">VICTOIRE</h2>
                <p className="text-white/90 text-2xl leading-relaxed">
                  "La boucle est bouclée."
                </p>
                <div className="p-6 border border-neon/30 bg-neon/5 rounded-lg">
                  <p className="text-xl text-yellow-400 font-bold animate-pulse">
                    VIENS VOIR LE MAÎTRE DU JEU
                  </p>
                </div>
                <button
                  onClick={() => { setRiddleStep(0); setStatus('IDLE'); }}
                  className="text-sm text-gray-500 hover:text-white underline mt-8"
                >
                  Fermer
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
