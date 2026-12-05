import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const reviews=defineCollection({loader:glob({pattern:'**/*.md',base:'./src/reviews'}),schema:z.object({title:z.string(),summary:z.string(),date:z.string(),brief:z.string(),tools:z.array(z.object({id:z.enum(['kilo','opencode','codex']),result:z.string(),note:z.string()}))})});
export const collections={reviews};