import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// Gag mode: a hidden set of silly toys for the hero section.
// Turn it on or off with ?gag (or ?gag=off), by typing "gag" anywhere,
// or by tapping "Hi, I'm Daniel." five times quickly. Each toy has its own
// toggle in the gag panel. Everything is stored in this browser only.

export const FEATURES = [
  { key: "throwFace", label: "Throwable face", hint: "Grab the portrait and fling it." },
  { key: "reactions", label: "Ow reactions", hint: "Squish and complain on impact." },
  { key: "knockWords", label: "Knockable headline", hint: "The face knocks words off the line." },
  { key: "counter", label: "Throw counter", hint: "Daniel has been thrown N times." },
  { key: "clones", label: "Face clones", hint: "Click empty space in the hero to spawn a face." },
  { key: "eyes", label: "Creepy eyes", hint: "My real eyes follow the cursor. Dizzy after spins." },
  { key: "headlines", label: "Honest headlines", hint: "The headline admits how this site got made." },
  { key: "runaway", label: "Runaway Hire me", hint: "A button that won't let you click it." },
  { key: "ballPit", label: "Ball pit (Konami)", hint: "↑↑↓↓←→←→BA or the button below." },
];

const DEFAULT_SETTINGS = Object.fromEntries(FEATURES.map((f) => [f.key, true]));
const ENABLED_KEY = "gag-mode";
const SETTINGS_KEY = "gag-settings";
const THROWS_KEY = "gag-throws";
const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
];

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: gag mode just won't persist */
  }
};

const initialEnabled = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("gag")) {
      const on = !["off", "0", "false"].includes(params.get("gag"));
      write(ENABLED_KEY, on);
      return on;
    }
  } catch {
    /* ignore */
  }
  return read(ENABLED_KEY, false) === true;
};

const GagContext = createContext({ enabled: false, on: () => false });

export const GagProvider = ({ children }) => {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...read(SETTINGS_KEY, {}),
  }));
  const [throws, setThrows] = useState(() => read(THROWS_KEY, 0));
  const [ballPitOpen, setBallPitOpen] = useState(false);
  const [wordsKnocked, setWordsKnocked] = useState(false);
  const resetHeroRef = useRef(null);

  const toggleEnabled = useCallback(() => {
    setEnabled((was) => {
      write(ENABLED_KEY, !was);
      return !was;
    });
  }, []);

  const setFeature = useCallback((key, value) => {
    setSettings((s) => {
      const next = { ...s, [key]: value };
      write(SETTINGS_KEY, next);
      return next;
    });
  }, []);

  const addThrow = useCallback(() => {
    setThrows((n) => {
      write(THROWS_KEY, n + 1);
      return n + 1;
    });
  }, []);

  // Secret keyboard triggers: "gag" toggles the mode, Konami opens the pit.
  const enabledRef = useRef(enabled);
  const settingsRef = useRef(settings);
  enabledRef.current = enabled;
  settingsRef.current = settings;
  useEffect(() => {
    let typed = "";
    let konami = 0;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      typed = (typed + (e.key.length === 1 ? e.key.toLowerCase() : "")).slice(-3);
      if (typed === "gag") {
        typed = "";
        toggleEnabled();
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
      if (konami === KONAMI.length) {
        konami = 0;
        if (enabledRef.current && settingsRef.current.ballPit) setBallPitOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleEnabled]);

  const value = useMemo(
    () => ({
      enabled,
      settings,
      on: (key) => enabled && !!settings[key],
      toggleEnabled,
      setFeature,
      throws,
      addThrow,
      ballPitOpen,
      setBallPitOpen,
      wordsKnocked,
      setWordsKnocked,
      resetHeroRef,
    }),
    [enabled, settings, toggleEnabled, setFeature, throws, addThrow, ballPitOpen, wordsKnocked]
  );

  return <GagContext.Provider value={value}>{children}</GagContext.Provider>;
};

export const useGag = () => useContext(GagContext);

// Five quick taps on an element toggles gag mode (the phone-friendly secret).
export const useSecretTaps = () => {
  const { toggleEnabled } = useGag();
  const taps = useRef([]);
  return useCallback(() => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1500), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      toggleEnabled();
    }
  }, [toggleEnabled]);
};
