import { getCollection } from "@/data";
import type { Course, Lesson } from "./types";
export const coursesRepository = getCollection<Course>("module:courses");
export const lessonsRepository = getCollection<Lesson>("module:lessons");
