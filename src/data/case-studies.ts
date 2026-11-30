export type CaseStudyStatus = 'concept' | 'production'

export type CaseStudyGroup = 'live' | 'workflow' | 'ai'

export interface CaseStudy {
  /** URL slug and i18n key under the `caseStudies` namespace. */
  slug: string
  status: CaseStudyStatus
  /** Index page section. */
  group: CaseStudyGroup
  /** Public URL of the running system, if any. */
  link?: string
}

// Concepts and case studies. Copy lives in src/i18n/locales/*/caseStudies.json under the slug.
export const caseStudies: CaseStudy[] = [
  { slug: 'jarvis', status: 'production', group: 'live', link: 'https://badminton.spexsol.sk' },
  { slug: 'fieldflow', status: 'concept', group: 'workflow' },
  { slug: 'invoiceflow', status: 'concept', group: 'workflow' },
  { slug: 'quoteflow', status: 'concept', group: 'workflow' },
  { slug: 'shiftflow', status: 'concept', group: 'workflow' },
  { slug: 'stockflow', status: 'concept', group: 'workflow' },
  { slug: 'fixflow', status: 'concept', group: 'workflow' },
  { slug: 'sales-assistant', status: 'concept', group: 'ai' },
  { slug: 'support-assistant', status: 'concept', group: 'ai' },
  { slug: 'knowledge-assistant', status: 'concept', group: 'ai' },
  { slug: 'workflow-coordinator', status: 'concept', group: 'ai' },
]

// The task fixes the tier by group; the copy lives under `pricing.<tier>` in caseStudies.json.
export const priceTier = (group: CaseStudyGroup) => (group === 'ai' ? 'individual' : 'automation')

export const getCaseStudyBySlug = (slug: string): CaseStudy | undefined =>
  caseStudies.find((c) => c.slug === slug)

/** Hero proof: the first entry of each group (live, workflow, ai). */
export const heroProof: CaseStudy[] = caseStudies.filter(
  (c, i, all) => all.findIndex((x) => x.group === c.group) === i,
)
