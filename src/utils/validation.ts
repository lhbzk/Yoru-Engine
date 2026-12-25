import { z } from 'zod';
import { ScraperError } from './errors';

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1, 'O parâmetro q é obrigatório').max(120, 'Consulta muito longa'),
  page: z.coerce.number().int().min(1).max(100).default(1),
  language: z.enum(['pt-BR', 'pt', 'en', 'ja']).optional(),
  dub: z.enum(['true', 'false']).optional(),
  sub: z.enum(['true', 'false']).optional()
});

export const idParamSchema = z
  .string()
  .trim()
  .min(1, 'Identificador obrigatório')
  .max(200, 'Identificador muito longo')
  .regex(/^[a-zA-Z0-9\-_%./]+$/, 'Identificador contém caracteres inválidos');

export function parseOrThrow<T>(schema: z.ZodSchema<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const msg = result.error.issues.map((i) => i.message).join('; ');
    throw new ScraperError('INVALID_PARAMETER', msg, 400);
  }
  return result.data;
}
