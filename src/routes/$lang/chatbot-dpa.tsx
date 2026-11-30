import { createFileRoute } from '@tanstack/react-router'
import { LegalDocument } from '~/components/legal/LegalDocument'
import { pageHead } from '~/utils/seo'

export const Route = createFileRoute('/$lang/chatbot-dpa')({
  head: ({ params }) =>
    pageHead(params.lang, '/chatbot-dpa', {
      title: 'legal:chatbotDpa.meta.title',
      description: 'legal:chatbotDpa.meta.description',
    }),
  component: () => <LegalDocument doc="chatbotDpa" />,
})
