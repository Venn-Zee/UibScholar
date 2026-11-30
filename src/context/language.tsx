import { en } from "@/src/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Language = "id" | "en";

export const DEFAULT_LANGUAGE: Language = "id";
const STORAGE_KEY = "uibscholar-language";

type Params = Record<string, string | number>;

// Bahasa aktif untuk kode di luar komponen React (mis. pesan error di context/auth).
let currentLanguage: Language = DEFAULT_LANGUAGE;

function interpolate(text: string, params?: Params): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in params ? String(params[k]) : `{${k}}`));
}

/** Terjemahkan teks sumber (Bahasa Indonesia). Placeholder memakai {nama}. */
export function translate(key: string, params?: Params, lang: Language = currentLanguage): string {
  const text = lang === "en" ? (en[key] ?? key) : key;
  return interpolate(text, params);
}

/** Versi global dari t() untuk kode non-komponen. Untuk komponen pakai useT(). */
export function tr(key: string, params?: Params): string {
  return translate(key, params);
}

const EN_MONTHS: Record<string, string> = { Mei: "May", Agu: "Aug", Okt: "Oct", Des: "Dec" };

/** Tanggal data memakai singkatan bulan Indonesia ("20 Okt 2026"); ubah ke Inggris bila perlu. */
function localizeDate(value: string, lang: Language): string {
  if (lang !== "en") return value;
  return value.replace(/\b(Mei|Agu|Okt|Des)\b/g, (m) => EN_MONTHS[m] ?? m);
}

type LanguageValue = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Params) => string;
  /** Format tanggal tampilan (mis. "20 Okt 2026" → "20 Oct 2026" di mode Inggris). */
  formatDate: (value: string) => string;
};

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);

  // Muat pilihan bahasa yang tersimpan; tanpa pilihan tersimpan, tetap Bahasa Indonesia.
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (active && (stored === "id" || stored === "en")) {
          currentLanguage = stored;
          setLanguageState(stored);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    currentLanguage = lang;
    setLanguageState(lang);
    AsyncStorage.setItem(STORAGE_KEY, lang).catch(() => {});
  }, []);

  const value = useMemo<LanguageValue>(
    () => ({
      language,
      setLanguage,
      t: (key, params) => translate(key, params, language),
      formatDate: (v) => localizeDate(v, language),
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** Hook terjemahan: `const { t } = useT();` lalu `t("Teks Indonesia")`. */
export function useT() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useT harus dipakai di dalam LanguageProvider");
  return ctx;
}
