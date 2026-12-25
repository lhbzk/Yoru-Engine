import { z } from 'zod';

export const languageAvailabilitySchema = z.object({
  code: z.enum(['pt-BR', 'pt', 'en', 'ja', 'unknown']),
  name: z.string(),
  type: z.enum(['audio', 'subtitle']),
  verified: z.boolean()
});

export const animeDetailsSchema = z.object({
  id: z.string(),
  title: z.string(),
  alternativeTitles: z.array(z.string()),
  japaneseTitle: z.string().nullable(),
  coverImage: z.string().nullable(),
  synopsis: z.string().nullable(),
  genres: z.array(z.string()),
  releaseYear: z.number().nullable(),
  season: z.string().nullable(),
  totalEpisodes: z.number().nullable(),
  status: z.string().nullable(),
  languages: z.array(languageAvailabilitySchema),
  sourceUrl: z.string().url()
});
