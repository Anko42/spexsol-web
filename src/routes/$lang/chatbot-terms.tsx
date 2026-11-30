import { createFileRoute } from '@tanstack/react-router'
import { LegalDocument } from '~/components/legal/LegalDocument'
import { pageHead } from '~/utils/seo'

export const Route = createFileRoute('/$lang/chatbot-terms')({
  head: ({ params }) =>
    pageHead(params.lang, '/chatbot-terms', {
      title: 'legal:chatbotTerms.meta.title',
      description: 'legal:chatbotTerms.meta.description',
    }),
  component: () => <LegalDocument doc="chatbotTerms" />,
})
