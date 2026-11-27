import { CategoryExpenses, CategoryResponseSchema, CategoryFilter, Expense } from "../agent/types";
import {filterExpensesByCategory } from "../utils/filter-expenses-helper";
import { computeAmounts } from "../utils/math-helpers";



export const computeByCategory = (input :CategoryFilter, expenses :Expense[]) :CategoryResponseSchema[] =>{
    let filteredExpensesByCategory :CategoryExpenses[] = filterExpensesByCategory(input, expenses);
    filteredExpensesByCategory = filteredExpensesByCategory.filter(categoryExpense => categoryExpense.category !== '');
    const filteredAmountByCategory :{category: string, amounts: number[]}[] = filteredExpensesByCategory.map(categoryExpenses => {     
       return {category:  categoryExpenses.category, amounts: 
        categoryExpenses.expenses.map(expense => expense.amount)}
    });
    return filteredAmountByCategory.map(categoryAmounts => {
        return {category: categoryAmounts.category, 
            amount: computeAmounts(input.computeBy, categoryAmounts.amounts)}
    })

}