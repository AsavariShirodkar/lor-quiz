import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Google Fonts ─────────────────────────────────────────────────────────────
const FONT_LINK_ID = "quiz-google-fonts";
if (typeof document !== "undefined" && !document.getElementById(FONT_LINK_ID)) {
  const link = document.createElement("link");
  link.id = FONT_LINK_ID;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap";
  document.head.appendChild(link);
}

// ─── Global styles ────────────────────────────────────────────────────────────
const STYLE_ID = "quiz-global-styles";
if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) {
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #000;
      min-height: 100vh;
    }
    /* CRT scanlines — above canvas, below quiz content */
    body::before {
      content: "";
      pointer-events: none;
      position: fixed;
      inset: 0;
      z-index: 2;
      background: repeating-linear-gradient(
        to bottom,
        transparent 0px, transparent 2px,
        rgba(0,0,0,0.10) 2px, rgba(0,0,0,0.10) 4px
      );
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0; }
    }
    .quiz-cursor {
      display: inline-block;
      width: 10px;
      height: 1.05em;
      margin-left: 4px;
      vertical-align: text-bottom;
      background: #39ff14;
      box-shadow: 0 0 12px #39ff14, 0 0 30px #39ff1466, 0 0 50px #39ff1422;
      animation: blink 1s step-start infinite;
      transition: background 0.2s, box-shadow 0.2s;
    }
    .quiz-cursor.erasing {
      background: #ff3939;
      box-shadow: 0 0 12px #ff3939, 0 0 28px #ff393966;
      animation: blink 0.32s step-start infinite;
    }
    @keyframes flicker {
      0%   { opacity: 1; }
      91%  { opacity: 1; }
      92%  { opacity: 0.86; }
      93%  { opacity: 1; }
      95%  { opacity: 0.91; }
      100% { opacity: 1; }
    }
    .quiz-card { animation: flicker 7s infinite; }
    .quiz-ans-btn {
      background: transparent;
      border: 1px solid rgba(57,255,20,0.30);
      cursor: pointer;
      transition:
        border-color 0.22s ease,
        box-shadow   0.22s ease,
        transform    0.18s ease,
        background   0.22s ease;
    }
    .quiz-ans-btn:hover:not(:disabled) {
      border-color: rgba(57,255,20,0.80) !important;
      background: rgba(57,255,20,0.07) !important;
      box-shadow:
        0 0 18px rgba(57,255,20,0.40),
        0 0 38px rgba(57,255,20,0.18),
        inset 0 0 14px rgba(57,255,20,0.10) !important;
      transform: scale(1.016) !important;
    }
    .quiz-ans-btn.is-selected {
      border-color: rgba(57,255,20,0.95) !important;
      background: rgba(57,255,20,0.08) !important;
      box-shadow:
        0 0 0 1px rgba(57,255,20,0.80),
        0 0 8px 2px rgba(57,255,20,0.45) !important;
    }
    .quiz-submit-btn {
      transition: box-shadow 0.22s ease, transform 0.18s ease, background 0.18s ease;
    }
    .quiz-submit-btn:hover {
      transform: scale(1.05) !important;
      box-shadow: 0 0 28px rgba(57,255,20,0.80), 0 0 56px rgba(57,255,20,0.40) !important;
      background: #52ff2a !important;
    }
  `;
  document.head.appendChild(style);
}

// ─── Design tokens ────────────────────────────────────────────────────────────
const G  = "#39ff14";
const G2 = "#2bcc10";
const FONTS = {
  mono:  "'Courier New', Courier, monospace",
  micro: "'Press Start 2P', monospace",
};

interface Option {
  label: string;
  value: string;
}

interface Question {
  id: number;
  question: string;
  options: Option[];
}

interface ScoreEntry {
  lang: string;
  score: number;
}

type Phase = "typing" | "idle" | "erasing" | "erased";

const QUESTIONS: Question[] = [
  {
    id: 1, question: "What is your current coding level?",
    options: [
      { label: "I have never coded",            value: "never" },
      { label: "I know basics of one language", value: "basics" },
      { label: "I have built small projects",   value: "projects" },
      { label: "I am comfortable with DSA",     value: "dsa" },
    ],
  },
  {
    id: 2, question: "Which year are you in?",
    options: [
      { label: "First Year",  value: "year_1" },
      { label: "Second Year", value: "year_2" },
      { label: "Third Year",  value: "year_3" },
      { label: "Fourth Year", value: "year_4" },
    ],
  },
  {
    id: 3, question: "Do you enjoy solving logical puzzles?",
    options: [
      { label: "Yes",        value: "yes" },
      { label: "Sometimes",  value: "sometimes" },
      { label: "Not really", value: "no" },
    ],
  },
  {
    id: 4, question: "Do you prefer seeing visual results quickly?",
    options: [
      { label: "Yes",            value: "yes" },
      { label: "Doesn't matter", value: "neutral" },
      { label: "No",             value: "no" },
    ],
  },
  {
    id: 5, question: "Do you enjoy understanding how things work internally?",
    options: [
      { label: "Very much",  value: "very_much" },
      { label: "A little",   value: "a_little" },
      { label: "Not really", value: "no" },
    ],
  },
  {
    id: 6, question: "Would you rather:",
    options: [
      { label: "Build apps users interact with",         value: "frontend" },
      { label: "Work on system logic behind the scenes", value: "backend" },
      { label: "Automate repetitive tasks",              value: "automation" },
      { label: "Optimize performance",                   value: "performance" },
    ],
  },
  {
    id: 7, question: "Are you okay with strict syntax and rules?",
    options: [
      { label: "Yes",     value: "yes" },
      { label: "Depends", value: "depends" },
      { label: "No",      value: "no" },
    ],
  },
  {
    id: 8, question: "Do you enjoy debugging deeply?",
    options: [
      { label: "Yes",               value: "yes" },
      { label: "Only if necessary", value: "sometimes" },
      { label: "No",                value: "no" },
    ],
  },
  {
    id: 9, question: "Are you currently learning C/C++ in college?",
    options: [
      { label: "Yes", value: "yes" },
      { label: "No",  value: "no" },
    ],
  },
  {
    id: 10, question: "Do you want something aligned with placements?",
    options: [
      { label: "Yes",      value: "yes" },
      { label: "Not sure", value: "not_sure" },
      { label: "No",       value: "no" },
    ],
  },
  {
    id: 11, question: "Do you prefer:",
    options: [
      { label: "Structure & discipline",              value: "structured" },
      { label: "Flexibility & quick experimentation", value: "flexible" },
    ],
  },
  {
    id: 12, question: "Do you get bored if results take long?",
    options: [
      { label: "Yes", value: "yes" },
      { label: "No",  value: "no" },
    ],
  },
  {
    id: 13, question: "Would you enjoy building websites?",
    options: [
      { label: "Yes",   value: "yes" },
      { label: "Maybe", value: "maybe" },
      { label: "No",    value: "no" },
    ],
  },
  {
    id: 14, question: "Are you interested in data / AI / automation?",
    options: [
      { label: "Yes",   value: "yes" },
      { label: "Maybe", value: "maybe" },
      { label: "No",    value: "no" },
    ],
  },
];

const TYPE_SPEED  = 34;
const ERASE_SPEED = 20;
const ERASE_PAUSE = 300;

// ─── BinaryRain canvas component ─────────────────────────────────────────────
// Classic matrix-rain: each column has a falling "head" + fading trail.
// Kept very dim so it never competes with the quiz UI.
function BinaryRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const CELL       = 16;   // px — font size + column width
    const TRAIL      = 18;   // characters in the glowing tail
    const BASE_SPEED = 0.4;  // rows/frame — slow, meditative pace

    let cols = [];
    let rafId;
    let W, H, numCols, numRows;

    function makeCol() {
      return {
        head:  Math.random() * -numRows * 2,           // start well above viewport
        speed: BASE_SPEED * (0.5 + Math.random() * 0.9),
        chars: Array.from({ length: TRAIL }, () => Math.random() < 0.5 ? "0" : "1"),
      };
    }

    function init() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      numCols = Math.floor(W / CELL);
      numRows = Math.ceil(H / CELL) + TRAIL + 2;
      cols = Array.from({ length: numCols }, () => makeCol());
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
    }

    let frameCount = 0;

    function draw() {
      frameCount++;

      // Semi-transparent fill — makes old characters fade out naturally
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, W, H);

      ctx.font = `${CELL - 1}px 'Courier New', monospace`;
      ctx.textAlign = "center";

      for (let c = 0; c < numCols; c++) {
        const col = cols[c];
        const headRow = Math.floor(col.head);
        const x = c * CELL + CELL / 2;

        // Occasionally mutate a char in the trail for a subtle shimmer
        if (frameCount % 6 === 0) {
          col.chars[Math.floor(Math.random() * TRAIL)] = Math.random() < 0.5 ? "0" : "1";
        }

        // Render the full trail from tail (oldest) → head (newest)
        for (let t = TRAIL - 1; t >= 0; t--) {
          const row = headRow - t;
          if (row < 0 || row > numRows) continue;
          const y = row * CELL;
          const trailRatio = t / (TRAIL - 1); // 0=tail end, 1=just behind head

          if (t === TRAIL - 1) {
            // Head: brightest — faint white-green tint
            ctx.fillStyle = "rgba(180, 255, 160, 0.22)";
          } else {
            // Trail: dark neon green, opacity squared for sharp falloff
            const alpha = trailRatio * trailRatio * 0.13;
            ctx.fillStyle = `rgba(15, 80, 15, ${alpha})`;
          }

          ctx.fillText(col.chars[TRAIL - 1 - t], x, y);
        }

        col.head += col.speed;

        // Reset column once tail clears the bottom
        if ((headRow - TRAIL) * CELL > H) {
          cols[c] = makeCol();
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    init();
    rafId = requestAnimationFrame(draw);

    const onResize = () => init();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        display: "block",
        pointerEvents: "none",
        opacity: 0.85,
      }}
    />
  );
}

// ─── useTerminal hook ─────────────────────────────────────────────────────────
function useTerminal(fullText: string, typeSpeed: number, eraseSpeed: number) {
  const [displayed, setDisplayed] = useState<string>("");
  const [phase,     setPhase]     = useState<Phase>("typing");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lenRef   = useRef<number>(0);
  const clearTimer = () => clearTimeout(timerRef.current);

  const startTyping = useCallback((text: string) => {
    clearTimer();
    lenRef.current = 0;
    setDisplayed("");
    setPhase("typing");
    const tick = () => {
      lenRef.current += 1;
      setDisplayed(text.slice(0, lenRef.current));
      if (lenRef.current >= text.length) {
        setPhase("idle");
      } else {
        timerRef.current = setTimeout(tick, typeSpeed);
      }
    };
    timerRef.current = setTimeout(tick, typeSpeed);
  }, [typeSpeed]);

  const startErasing = useCallback((currentText: string) => {
    clearTimer();
    lenRef.current = currentText.length;
    setPhase("erasing");
    const tick = () => {
      lenRef.current -= 1;
      setDisplayed(currentText.slice(0, lenRef.current));
      if (lenRef.current <= 0) {
        setDisplayed("");
        setPhase("erased");
      } else {
        timerRef.current = setTimeout(tick, eraseSpeed);
      }
    };
    timerRef.current = setTimeout(tick, eraseSpeed);
  }, [eraseSpeed]);

  useEffect(() => {
    startTyping(fullText);
    return clearTimer;
  }, [fullText]);

  return { displayed, phase, startErasing };
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Quiz() {
  const [current,        setCurrent]        = useState(0);
  const [selected,       setSelected]       = useState(null);
  const [answersVisible, setAnswersVisible] = useState(false);
  const [finished,       setFinished]       = useState(false);

  // ─── Score states ─────────────────────────────────────────────────────────
  const [cppScore,    setCppScore]    = useState(0);
  const [pythonScore, setPythonScore] = useState(0);
  const [javaScore,   setJavaScore]   = useState(0);
  const [jsScore,     setJsScore]     = useState(0);

  // ─── Skip path states ──────────────────────────────────────────────────────
  const [skipped,          setSkipped]          = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

  const q      = QUESTIONS[current];
  const isLast = current === QUESTIONS.length - 1;

  const { displayed, phase, startErasing } = useTerminal(q.question, TYPE_SPEED, ERASE_SPEED);

  useEffect(() => {
    if (phase === "idle")    setAnswersVisible(true);
    if (phase === "erasing") setAnswersVisible(false);
  }, [phase]);

  useEffect(() => {
    if (phase === "erased") {
      if (isLast) {
        setFinished(true);
      } else {
        setCurrent((c) => c + 1);
        setSelected(null);
      }
    }
  }, [phase]);

  // Apply score delta (+1 for new pick, -1 to reverse old pick if changing)
  const applyScore = (qId: number, value: string, delta: number): void => {
    if (qId === 3  && value === "yes")        { setCppScore(prev => prev + delta); }
    if (qId === 7  && value === "yes")        { setCppScore(prev => prev + delta); }
    if (qId === 8  && value === "yes")        { setCppScore(prev => prev + delta); }
    if (qId === 9  && value === "yes")        { setCppScore(prev => prev + delta); }

    if (qId === 1  && value === "never")      { setPythonScore(prev => prev + delta); }
    if (qId === 6  && value === "automation") { setPythonScore(prev => prev + delta); }
    if (qId === 14 && value === "yes")        { setPythonScore(prev => prev + delta); }
    if (qId === 11 && value === "flexible")   { setPythonScore(prev => prev + delta); }
    if (qId === 7  && value === "no")         { setPythonScore(prev => prev + delta); }

    if (qId === 10 && value === "yes")        { setJavaScore(prev => prev + delta); }
    if (qId === 11 && value === "structured") { setJavaScore(prev => prev + delta); }
    if (qId === 6  && value === "backend")    { setJavaScore(prev => prev + delta); }

    if (qId === 4  && value === "yes")        { setJsScore(prev => prev + delta); }
    if (qId === 13 && value === "yes")        { setJsScore(prev => prev + delta); }
    if (qId === 12 && value === "yes")        { setJsScore(prev => prev + delta); }
  };

  const handleAnswer = (i) => {
    if (phase !== "idle") return;
    if (i === selected) return;               // tapping same option does nothing

    // Reverse score of previously selected option (if any)
    if (selected !== null) {
      applyScore(q.id, q.options[selected].value, -1);
    }

    // Apply score for newly selected option
    applyScore(q.id, q.options[i].value, +1);

    setSelected(i);
  };

  const handleSubmit = () => {
    if (selected === null || phase !== "idle") return;
    setTimeout(() => startErasing(displayed), ERASE_PAUSE);
  };

  const showSubmit = selected !== null && phase === "idle";

  const statusText =
    phase === "typing"  ? "// LOADING_QUERY..."   :
    phase === "erasing" ? "// ERASING_DATA..."    :
    phase === "erased"  ? "// BUFFER_CLEAR..."    :
    selected === null   ? "// AWAITING_INPUT"     :
                          "// ANSWER_SELECTED ✓";

  // ── Finished screen ───────────────────────────────────────────────────────────
  if (finished) {
    // Build, sort descending, slice top 2
    const scores: ScoreEntry[] = [
      { lang: "C++",        score: cppScore    },
      { lang: "Python",     score: pythonScore },
      { lang: "Java",       score: javaScore   },
      { lang: "JavaScript", score: jsScore     },
    ];
    const top2 = [...scores].sort((a, b) => b.score - a.score).slice(0, 2);

    return (
      <>
        <BinaryRain />
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONTS.mono,
            padding: "32px 16px",
            boxSizing: "border-box",
            overflowY: "auto",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ width: "100%", maxWidth: 480, textAlign: "center" }}
          >
            {/* Header */}
            <div style={{
              fontFamily: FONTS.micro,
              fontSize: 10,
              color: G,
              textShadow: `0 0 20px ${G}, 0 0 40px ${G}66`,
              letterSpacing: "0.2em",
              marginBottom: 32,
            }}>
              ■ SESSION_COMPLETE ■
            </div>

            {/* Subheader */}
            <div style={{
              fontFamily: FONTS.micro,
              fontSize: 7,
              color: G,
              opacity: 0.45,
              letterSpacing: "0.18em",
              marginBottom: 28,
            }}>
              RECOMMENDED_LANGUAGES::OUTPUT
            </div>

            {/* Top 2 result cards — clickable buttons (no action yet) */}
            {top2.map((item, i) => (
              <motion.button
                key={item.lang}
                onClick={() => {}}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 + i * 0.18 }}
                style={{
                  width: "100%",
                  marginBottom: 16,
                  padding: "20px 28px",
                  border: `1px solid ${i === 0 ? G + "bb" : G + "44"}`,
                  borderRadius: 4,
                  background: i === 0 ? "rgba(57,255,20,0.08)" : "rgba(57,255,20,0.03)",
                  boxShadow: i === 0
                    ? `0 0 24px ${G}44, 0 0 48px ${G}1a, inset 0 0 20px ${G}0a`
                    : `0 0 10px ${G}1a`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease",
                }}
                whileHover={{
                  boxShadow: `0 0 0 1px ${G}, 0 0 8px 2px ${G}99`,
                }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Rank + language name */}
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{
                    fontFamily: FONTS.micro,
                    fontSize: 7,
                    color: G,
                    opacity: i === 0 ? 1 : 0.4,
                    letterSpacing: "0.12em",
                  }}>
                    {i === 0 ? "#1" : "#2"}
                  </span>
                  <span style={{
                    fontFamily: FONTS.mono,
                    fontSize: i === 0 ? 22 : 18,
                    color: G,
                    textShadow: i === 0
                      ? `0 0 12px ${G}, 0 0 28px ${G}88`
                      : `0 0 6px ${G}66`,
                    letterSpacing: "0.06em",
                  }}>
                    {item.lang}
                  </span>
                </div>

                {/* Score badge */}
                <span style={{
                  fontFamily: FONTS.micro,
                  fontSize: 7,
                  color: i === 0 ? "#000" : G,
                  background: i === 0 ? G : "transparent",
                  border: `1px solid ${G}${i === 0 ? "" : "55"}`,
                  borderRadius: 2,
                  padding: "4px 10px",
                  letterSpacing: "0.1em",
                  boxShadow: i === 0 ? `0 0 12px ${G}88` : "none",
                  pointerEvents: "none",
                }}>
                  {item.score}pt{item.score !== 1 ? "s" : ""}
                </span>
              </motion.button>
            ))}

            {/* Footer note */}
            <div style={{
              fontFamily: FONTS.micro,
              fontSize: 7,
              color: G,
              opacity: 0.2,
              letterSpacing: "0.15em",
              marginTop: 28,
            }}>
              TERMINAL_READY_FOR_NEW_SESSION
            </div>
          </motion.div>
        </div>
      </>
    );
  }

  // ── Skip screen — all four languages, no scores ─────────────────────────────
  if (skipped) {
    const ALL_LANGS = ["C++", "Python", "Java", "JavaScript"];
    return (
      <>
        <BinaryRain />
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONTS.mono,
          padding: "32px 16px",
          boxSizing: "border-box",
          overflowY: "auto",
        }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ width: "100%", maxWidth: 480, textAlign: "center" }}
          >
            {/* Header */}
            <div style={{
              fontFamily: FONTS.micro,
              fontSize: 9,
              color: G,
              textShadow: `0 0 16px ${G}, 0 0 32px ${G}66`,
              letterSpacing: "0.2em",
              marginBottom: 10,
            }}>
              ■ EXPLORE LANGUAGES ■
            </div>
            <div style={{
              fontFamily: FONTS.micro,
              fontSize: 7,
              color: G,
              opacity: 0.4,
              letterSpacing: "0.16em",
              marginBottom: 32,
            }}>
              SELECT_ONE_TO_CONTINUE
            </div>

            {/* Language cards */}
            {ALL_LANGS.map((lang, i) => (
              <motion.button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut", delay: 0.1 + i * 0.1 }}
                whileHover={{ boxShadow: `0 0 0 1px ${G}, 0 0 8px 2px ${G}99` }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: "100%",
                  marginBottom: 12,
                  padding: "18px 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: selectedLanguage === lang ? "rgba(57,255,20,0.10)" : "rgba(57,255,20,0.03)",
                  border: `1px solid ${selectedLanguage === lang ? G + "cc" : G + "33"}`,
                  borderRadius: 4,
                  boxShadow: selectedLanguage === lang
                    ? `0 0 20px ${G}44, inset 0 0 16px ${G}0a`
                    : "none",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
                }}
              >
                <span style={{
                  fontFamily: FONTS.mono,
                  fontSize: 18,
                  color: G,
                  textShadow: selectedLanguage === lang
                    ? `0 0 12px ${G}, 0 0 24px ${G}88`
                    : `0 0 6px ${G}55`,
                  letterSpacing: "0.06em",
                }}>
                  {lang}
                </span>
                {selectedLanguage === lang && (
                  <span style={{
                    fontFamily: FONTS.micro,
                    fontSize: 7,
                    color: "#000",
                    background: G,
                    borderRadius: 2,
                    padding: "4px 10px",
                    letterSpacing: "0.1em",
                    boxShadow: `0 0 10px ${G}88`,
                  }}>
                    SELECTED
                  </span>
                )}
              </motion.button>
            ))}

            {/* Back link */}
            <motion.button
              onClick={() => setSkipped(false)}
              style={{
                marginTop: 12,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontFamily: FONTS.micro,
                fontSize: 7,
                color: G,
                opacity: 0.3,
                letterSpacing: "0.14em",
                textDecoration: "underline",
                textUnderlineOffset: 3,
                padding: "4px 0",
                transition: "opacity 0.2s ease",
              }}
              whileHover={{ opacity: 0.8 }}
            >
              ← Back to quiz
            </motion.button>
          </motion.div>
        </div>
      </>
    );
  }

  // ── Quiz screen ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* Layer 1 — binary rain canvas */}
      <BinaryRain />

      {/* Layer 3 — quiz UI (z-index 10, above canvas + scanlines) */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 16px",
          fontFamily: FONTS.mono,
          boxSizing: "border-box",
          overflowY: "auto",
        }}
      >
        {/* ── Terminal title bar ── */}
        <div style={{ width: "100%", maxWidth: 576, marginBottom: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              background: "rgba(57,255,20,0.05)",
              borderTop:    `1px solid ${G}44`,
              borderLeft:   `1px solid ${G}44`,
              borderRight:  `1px solid ${G}44`,
              borderRadius: "4px 4px 0 0",
            }}
          >
            {["33","66","99"].map((op, i) => (
              <span key={i} style={{ color: `${G}${op}`, fontSize: 10 }}>▪</span>
            ))}
            <span style={{ fontFamily: FONTS.micro, color: G, fontSize: 8, opacity: 0.45, letterSpacing: "0.18em", marginLeft: 10 }}>
              QUIZ_TERMINAL.EXE — SESSION_001
            </span>
          </div>
        </div>

        {/* ── Card ── */}
        <div
          className="quiz-card"
          style={{
            width: "100%",
            maxWidth: 576,
            padding: 32,
            background: "rgba(0, 10, 0, 0.85)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            border: `1px solid ${G}33`,
            borderTop: "none",
            borderRadius: "0 0 4px 4px",
            boxShadow: `0 0 0 1px ${G}0d, 0 0 50px ${G}1a, 0 0 100px ${G}0a, inset 0 0 60px ${G}08`,
          }}
        >
          {/* Progress */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <span style={{ fontFamily: FONTS.micro, color: G2, fontSize: 8, letterSpacing: "0.15em", opacity: 0.55 }}>
              Q_{String(current + 1).padStart(2,"0")}_OF_{String(QUESTIONS.length).padStart(2,"0")}
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, maxWidth: 280, justifyContent: "flex-end" }}>
              {QUESTIONS.map((_, i) => (
                <div key={i} style={{
                  width: 14, height: 3, borderRadius: 2,
                  background: i <= current ? G : `${G}1a`,
                  boxShadow: i === current ? `0 0 8px ${G}, 0 0 16px ${G}66` : i < current ? `0 0 4px ${G}66` : "none",
                  opacity: i < current ? 0.45 : 1,
                  transition: "all 0.3s ease",
                }} />
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${G}44, transparent)`, marginBottom: 24 }} />

          {/* Question */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: FONTS.micro, fontSize: 7, color: G2, opacity: 0.4, letterSpacing: "0.22em", marginBottom: 10 }}>
              QUERY::INPUT
            </div>
            <p style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              color: G,
              textShadow: `0 0 10px ${G}, 0 0 24px ${G}66, 0 0 48px ${G}33`,
              minHeight: "3.5rem",
              letterSpacing: "0.05em",
              lineHeight: 1.7,
              margin: 0,
            }}>
              <span style={{ opacity: 0.3, marginRight: 8 }}>{">"}</span>
              {displayed}
              <span className={`quiz-cursor${phase === "erasing" ? " erasing" : ""}`} />
            </p>
          </div>

          {/* Answer buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, minHeight: 156 }}>
            <AnimatePresence>
              {answersVisible && q.options.map((option, i) => (
                <motion.button
                  key={`${current}-${i}`}
                  onClick={() => handleAnswer(i)}
                  disabled={false}
                  className={`quiz-ans-btn${selected === i ? " is-selected" : ""}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.32, ease: "easeOut", delay: i * 0.11 }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "12px 20px",
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    letterSpacing: "0.06em",
                    color: G,
                    textShadow: selected === i ? `0 0 10px ${G}, 0 0 22px ${G}88` : `0 0 6px ${G}66`,
                    borderRadius: 3,
                  }}
                >
                  <span style={{
                    fontFamily: FONTS.micro,
                    fontSize: 8,
                    opacity: selected === i ? 0.7 : 0.32,
                    marginRight: 14,
                    letterSpacing: "0.1em",
                    color: G,
                  }}>
                    [{["A","B","C","D"][i]}]
                  </span>
                  {option.label}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${G}33, transparent)`, marginBottom: 20 }} />

          {/* Footer */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 38 }}>
            <span style={{ fontFamily: FONTS.micro, fontSize: 7, color: G, opacity: 0.32, letterSpacing: "0.15em" }}>
              {statusText}
            </span>

            <AnimatePresence>
              {showSubmit && (
                <motion.button
                  key="submit"
                  onClick={handleSubmit}
                  className="quiz-submit-btn"
                  initial={{ opacity: 0, x: 14, scale: 0.92 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 14, scale: 0.92 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  style={{
                    fontFamily: FONTS.micro,
                    fontSize: 8,
                    letterSpacing: "0.15em",
                    padding: "10px 22px",
                    color: "#000",
                    background: G,
                    border: `1px solid ${G}`,
                    borderRadius: 3,
                    cursor: "pointer",
                    boxShadow: `0 0 20px ${G}99, 0 0 44px ${G}44`,
                    textShadow: "none",
                    fontWeight: "bold",
                  }}
                >
                  {isLast ? "SUBMIT ✓" : "CONFIRM >>"}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Skip button — fixed bottom-right, always visible */}
      <motion.button
        onClick={() => setSkipped(true)}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 20,
          background: "rgba(0,10,0,0.85)",
          border: `1px solid ${G}44`,
          borderRadius: 4,
          cursor: "pointer",
          fontFamily: FONTS.micro,
          fontSize: 7,
          color: G,
          opacity: 0.55,
          letterSpacing: "0.12em",
          padding: "10px 16px",
          backdropFilter: "blur(8px)",
          transition: "opacity 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
        }}
        whileHover={{
          opacity: 1,
          boxShadow: `0 0 0 1px ${G}, 0 0 8px 2px ${G}66`,
        }}
      >
        Skip → explore all languages
      </motion.button>
    </>
  );
}
