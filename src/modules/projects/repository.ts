import { getCollection } from "@/data";
import type { Project } from "./types";
export const projectsRepository = getCollection<Project>("module:projects");
