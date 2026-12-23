import { useApp } from '../app-context'
import type { Text } from '../content'

/** Marks invented content. Empty the note in content.ts to remove the label. */
export function DemoLabel({ text, className = '' }: { text: Text; className?: string }) {
  const { t } = useApp()
  return t(text) ? <span className={`demo ${className}`}>{t(text)}</span> : null
}
