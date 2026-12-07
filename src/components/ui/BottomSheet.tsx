import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

export function BottomSheet({ title, onClose, children, ref }: {
  title: string
  onClose: () => void
  children: ReactNode
  ref?: RefObject<HTMLDialogElement | null>
}) {
  const titleId = useId()
  const reducedMotion = useReducedMotion()
  const internalRef = useRef<HTMLDialogElement>(null)
  const dialogRef = ref ?? internalRef
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previouslyFocused = document.activeElement
    dialog.showModal()

    return () => {
      dialog.close()
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [dialogRef])

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [title])

  return (
    <dialog
      className="sheet-dialog"
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.section
        className="sheet-panel"
        initial={{ y: reducedMotion ? 0 : 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.2, 0, 0, 1] }}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <button type="button" className="sheet-close" onClick={onClose} aria-label="Close sheet">
          <X size={20} aria-hidden="true" />
        </button>
        <h2 id={titleId} ref={titleRef} tabIndex={-1}>{title}</h2>
        {children}
      </motion.section>
    </dialog>
  )
}
