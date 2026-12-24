import type { Locale } from "./config";
import { en } from "./en";
import { th, type Dictionary } from "./th";

const DICTIONARIES: Record<Locale, Dictionary> = { th, en };

export const getDictionary = (locale: Locale): Dictionary => DICTIONARIES[locale];
