import { getCollection } from "@/data";
import type { JournalEntry } from "./types";
export const journalRepository = getCollection<JournalEntry>("module:journal");
