import auth from "./en/auth";
import content from "./en/content";
import core from "./en/core";
import main from "./en/main";

/**
 * Kamus terjemahan Inggris. Key = teks sumber dalam Bahasa Indonesia (bahasa default),
 * sehingga mode Indonesia tidak butuh kamus dan teks yang belum diterjemahkan tetap tampil (fallback).
 */
export const en: Record<string, string> = { ...core, ...auth, ...main, ...content };
