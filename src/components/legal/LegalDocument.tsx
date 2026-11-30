import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LegalLayout } from '~/components/legal/LegalLayout'
import { LegalSection } from '~/components/legal/LegalSection'
import { NumberedList } from '~/components/legal/NumberedList'
import { ContactLegalCTA } from '~/components/legal/ContactLegalCTA'
import { useLang } from '~/hooks/useLang'

type Section = { heading: string; paragraphs: string[]; items: string[] }

export function LegalDocument({ doc }: { doc: 'chatbotTerms' | 'chatbotDpa' }) {
  const { t } = useTranslation('legal')
  const lang = useLang()
  const sections = t(`${doc}.sections`, { returnObjects: true }) as Section[]
  const other = doc === 'chatbotTerms' ? 'chatbotDpa' : 'chatbotTerms'

  return (
    <LegalLayout
      title={t(`${doc}.title`)}
      lastUpdatedLabel={t(`${doc}.lastUpdatedLabel`)}
      lastUpdated={t(`${doc}.lastUpdated`)}
    >
      <LegalSection>
        <p>{t(`${doc}.intro`)}</p>
      </LegalSection>

      {sections.map((s) => (
        <LegalSection key={s.heading} heading={s.heading}>
          {s.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {s.items.length > 0 && (
            <NumberedList
              items={s.items.map((text, i) => ({ number: String(i + 1).padStart(2, '0'), text }))}
            />
          )}
        </LegalSection>
      ))}

      <LegalSection>
        <address className="not-italic flex flex-col gap-1 text-[16px] leading-[1.8] tracking-[0.01em] text-fg-muted">
          <span className="text-fg">{t('terms.sections.contact.company')}</span>
          <span>{t('terms.sections.contact.address')}</span>
          <span>{t('terms.sections.contact.ico')}</span>
          <span>{t('terms.sections.contact.dic')}</span>
          <span>{t('terms.sections.contact.registry')}</span>
          <span>
            {t('terms.sections.contact.emailLabel')}:{' '}
            <a href="mailto:skalicky@spexsol.sk" className="link-underline text-fg">
              skalicky@spexsol.sk
            </a>
          </span>
        </address>
        <p>
          {t(`${doc}.related`)}{' '}
          <Link
            to={other === 'chatbotDpa' ? '/$lang/chatbot-dpa' : '/$lang/chatbot-terms'}
            params={{ lang }}
            className="link-underline text-fg"
          >
            {t(`${other}.title`)}
          </Link>
        </p>
      </LegalSection>

      <ContactLegalCTA
        heading={t('terms.cta.heading')}
        subtitle={t('terms.cta.subtitle')}
        buttonLabel={t('terms.cta.button')}
        lang={lang}
      />
    </LegalLayout>
  )
}
