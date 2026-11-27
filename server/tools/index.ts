import { tool } from "ai"
import { buildSchemaWithCategories, CategoryFilterSchema, ComputeFilterSchema, ListFilterSchema } from "./schemas"

export const getTools = (categories: string[]) => {

    const tools = {
        computeExpenses: tool({
            description: `Computes a single statistic (mean/average, median, sum/total, min, max) over ALL expenses,
            regardless of category. Expenses can be filtered by date range and by minimum/maximum amount, and outliers can be excluded.
            Returns one number, or null if no expenses match.
            Use this only for questions that do NOT mention a category (e.g. "How much did I spend in total in September?").
            If the question mentions one or more categories, use computeByCategory instead.`,
            inputSchema: ComputeFilterSchema
        }),
        computeByCategory: tool({
            description: `Computes a statistic (mean/average, median, sum/total, min, max) separately for each category.
            Expenses can be filtered by date range and by minimum/maximum amount, and outliers can be excluded (detected within each category).
            Returns a list of { category, amount } entries; amount is null if a category has no matching expenses.
            Use this whenever the question mentions a category, for example:
            - one category ("What's my average dining expense?")
            - several categories ("Did I spend more on dining or groceries?")
            - all categories ("Show my spending by category", "What are my top 3 categories?")`,
            inputSchema: buildSchemaWithCategories(CategoryFilterSchema, categories)
        }),
        getExpensesList: tool({
            description: `Returns the individual expenses (date, amount, category, vendor) that match the filters.
            Expenses can be filtered by category, date range and minimum/maximum amount, and outliers can be excluded.
            Use this when the user wants to SEE specific expenses rather than a calculated number
            (e.g. "Show me all my expenses from September", "What expenses did I have over $200?").
            Do not use this to calculate totals or averages; use the compute tools for that.`,
            inputSchema: buildSchemaWithCategories(ListFilterSchema, categories)
        })
    }
    return tools;

} 