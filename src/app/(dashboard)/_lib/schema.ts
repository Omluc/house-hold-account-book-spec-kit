import { format, isMatch, isValid, parseISO } from "date-fns";
import { z } from "zod";
import { normalizeAmount } from "@/utils/format";

export const entrySchema = z.object({
  date: z
    .string()
    .refine((value) => isMatch(value, "yyyy-MM-dd"), {
      message: "日付はYYYY-MM-DD形式で入力してください",
    })
    .refine((value) => {
      const parsed = parseISO(value);
      return isValid(parsed) && format(parsed, "yyyy-MM-dd") === value;
    }, "存在しない日付です"),
  type: z.enum(["income", "expense"]),
  amount: z
    .union([z.number(), z.string()])
    .transform((val) => normalizeAmount(val) ?? Number.NaN)
    .pipe(z.number().int().positive("金額は1以上で入力してください。")),
  memo: z.string().optional(),
});

export type EntryInputParsed = z.infer<typeof entrySchema>;

const limitSchema = z.union([z.literal("all"), z.coerce.number().int().min(1).max(100)]).optional();

export const paginationSchema = z.object({
  limit: limitSchema,
  offset: z.coerce.number().int().min(0).default(0),
});

export const parsePagination = (url: string) => {
  const searchParams = new URL(url).searchParams;
  const limit = searchParams.get("limit");
  const offset = searchParams.get("offset");
  const parsed = paginationSchema.safeParse({
    limit: limit ?? undefined,
    offset: offset ?? undefined,
  });
  if (!parsed.success) return { limit: undefined, offset: 0 };
  const limitValue = parsed.data.limit === "all" ? undefined : parsed.data.limit;
  return { limit: limitValue, offset: parsed.data.offset };
};
