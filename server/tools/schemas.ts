import z from "zod";

export const BaseFilterSchema = z.object({
    startDate: z.string().optional().describe("date format: YYYY-MM-DD"),
    endDate: z.string().optional().describe("date format: YYYY-MM-DD"),
    excludeOutliers: z.boolean().optional().describe("for outliers/unusual one-time purchases"),
    minAmount: z.number().optional().describe("expenses over 50 means minAmount = 50"),
    maxAmount: z.number().optional().describe("expenses up to 200 means maxAmount = 200")
});

export const ComputeFilterSchema = BaseFilterSchema.extend(
    { computeBy: z.enum(['mean', 'median', 'sum', 'min', 'max']).describe(`mean means avarage, total means sum,
        max and min means the highest/lowest expense`) });

export const CategoryFilterSchema = ComputeFilterSchema.extend({
    categories: z.array(z.string()).optional()
        .describe("empty array/omit this field for all categories")
});

export const ListFilterSchema = BaseFilterSchema.extend({
    categories: z.array(z.string()).optional()
        .describe("empty array/omit this field for all categories")
});

export const buildSchemaWithCategories = <S extends z.ZodRawShape>(schema :z.ZodObject<S>, categories :string[]) => {
        return schema.extend({ categories: 
        z.array(z.enum(categories)).optional().describe("empty array/omit this field for all categories") });
}