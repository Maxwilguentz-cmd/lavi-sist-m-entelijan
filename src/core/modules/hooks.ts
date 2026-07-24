import { listModules } from "./registry";
export function useModuleRegistry() {
  return listModules();
}
