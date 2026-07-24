import { getCollection } from "@/data";
import type { Note } from "./types";
export const notesRepository = getCollection<Note>("module:notes");
