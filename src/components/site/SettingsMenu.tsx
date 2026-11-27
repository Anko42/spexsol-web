import { Settings } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LangSwitcher } from '~/components/site/LangSwitcher'
import { ThemeToggle } from '~/components/site/ThemeToggle'

/** Below sm: one gear button opening the language switch and theme toggle (disclosure pattern). */
export function SettingsMenu() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  return (
    <div
      ref={root}
      className="relative sm:hidden"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
      // null relatedTarget (Safari click focus, tap) is left to the pointerdown listener
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={t('settings')}
        aria-expanded={open}
        aria-controls="header-settings"
        onClick={() => setOpen(!open)}
        className="label inline-flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-fg/5 hover:!text-fg aria-expanded:bg-fg/[0.06] aria-expanded:!text-fg"
      >
        <Settings aria-hidden="true" className="size-4" />
      </button>
      <div
        id="header-settings"
        role="group"
        aria-label={t('settings')}
        hidden={!open}
        className="absolute right-0 top-full mt-3 flex flex-col items-start gap-1 rounded-card bg-surface p-2 shadow-[0_0_0_1px_var(--line),var(--shadow-float)]"
      >
        <div className="px-2.5">
          <LangSwitcher />
        </div>
        <ThemeToggle />
      </div>
    </div>
  )
}
