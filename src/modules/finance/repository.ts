import { getCollection } from "@/data";
import type { Budget, FinanceAccount, FinanceTransaction } from "./types";
export const financeAccountsRepository = getCollection<FinanceAccount>(
  "module:finance-accounts",
);
export const financeTransactionsRepository = getCollection<FinanceTransaction>(
  "module:finance-transactions",
);
export const financeBudgetsRepository = getCollection<Budget>(
  "module:finance-budgets",
);
