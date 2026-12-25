import { z } from 'zod';
import { languageAvailabilitySchema } from './anime';

export const episodeItemSchema = z.object({
  number: z.union([z.number(), z.string()]),
  title: z.string().nullable(),
  episodeId: z.string(),
  languages: z.array(languageAvailabilitySchema),
  thumbnail: z.string().nullable(),
  sourceUrl: z.string().url()
});
