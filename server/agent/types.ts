import z from "zod";
import {BaseFilterSchema, CategoryFilterSchema, ComputeFilterSchema, ListFilterSchema} from "../tools/schemas";

export interface Expense {
  date: string,
  amount: number,
  category: string | null,
  vendor: string
}

export type BaseFilter = z.infer<typeof BaseFilterSchema>;

export type ComputeFilter = z.infer<typeof ComputeFilterSchema>;

export type Computations = ComputeFilter['computeBy'];

export type CategoryFilter = z.infer<typeof CategoryFilterSchema>;

export type ListFilter = z.infer<typeof ListFilterSchema>;

export interface CategoryResponseSchema {
  category: string,
  amount: number | null
}

export interface CategoryExpenses {
  category: string,
  expenses: Expense[]
}



