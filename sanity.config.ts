/**
 * Sanity Studio Configuration
 *
 * This file configures the Sanity Studio for content management.
 * Run `npx sanity init` in a separate Sanity Studio project to manage content.
 */

import { defineConfig } from 'sanity'
import { schemas } from './sanity/schemas'

export default defineConfig({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  schema: {
    types: schemas,
  },
})
