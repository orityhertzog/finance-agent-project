import { CategoryExpenses, Expense, ListFilter } from "../agent/types"
import {filterExpensesByCategory } from "../utils/filter-expenses-helper";

export const getExpensesList = (input :ListFilter, expenses :Expense[]) :Expense[] => {
    const filteredExpenses :CategoryExpenses[] = filterExpensesByCategory(input, expenses);
    return filteredExpenses.flatMap(value => value.expenses);
    
}