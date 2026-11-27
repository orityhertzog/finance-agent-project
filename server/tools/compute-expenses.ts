import { ComputeFilter, Expense } from "../agent/types";
import {filterExpenses } from "../utils/filter-expenses-helper";
import { computeAmounts } from "../utils/math-helpers";



export const computeExpenses = (input: ComputeFilter, expenses: Expense[]): number | null => {
    const filteredExpenses: Expense[] = filterExpenses(input, expenses);
    const filteredAmount: number[] = filteredExpenses.map(expense => expense.amount);
    if (filteredAmount.length === 0) return null;
    return computeAmounts(input.computeBy, filteredAmount);
}


