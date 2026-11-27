import { BaseFilter, CategoryExpenses, Expense, ListFilter } from "../agent/types";
import { detectAnomalies } from "./anomaly-helper";
import { groupBy } from "./array-helpers";
import { isBetween } from "./date-helpers";

const OUTLIER_MULTIPLIER: number = 2;


export const filterExpenses = (filters: BaseFilter, expenses: Expense[]): Expense[] => {
    let filteredExpenses: Expense[] = expenses.filter(expense => isBetween(expense.date, filters.startDate, filters.endDate));
    if (filters.minAmount != undefined) {
        const minAmount = filters.minAmount;
        filteredExpenses = filteredExpenses.filter(expense => expense.amount >= minAmount);
    }
    if (filters.maxAmount != undefined) {
        const maxAmount = filters.maxAmount;
        filteredExpenses = filteredExpenses.filter(expense => expense.amount <= maxAmount);
    }
    if (filters.excludeOutliers) {
        const anomalies: Expense[] = detectAnomalies(filteredExpenses, OUTLIER_MULTIPLIER);
        const anomaliesSet = new Set(anomalies);
        filteredExpenses = filteredExpenses.filter(expense => !anomaliesSet.has(expense));
    }
    return filteredExpenses;
}

export const filterExpensesByCategory = (filters: ListFilter, expenses: Expense[]): CategoryExpenses[] => {
    const response: CategoryExpenses[] = [];
    if (filters.categories == undefined || filters.categories.length === 0) {
        const grouping: Record<string, Expense[]> = groupBy(expenses,
            expense => expense.category == null ? '' : expense.category);
        for (const [category, expensesOfCategory] of Object.entries(grouping)) {
            response.push({ category: category, expenses: filterExpenses(filters, expensesOfCategory) })
        }

    }
    else {
        for (let category of filters.categories) {
            response.push({
                category: category, 
                expenses: filterExpenses(filters, expenses.filter(expense => 
                    expense.category?.toLocaleLowerCase() === category.toLocaleLowerCase()))
            });
        }
    }
    return response;
}

