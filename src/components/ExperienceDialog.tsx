import { motion } from 'framer-motion'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function ExperienceDialog({
  children,
  className,
  label,
  onClose,
}: {
  children: ReactNode
  className: string
  label: string
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element?.showModal()
    return () => {
      element?.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])

  return (
    <motion.dialog
      ref={dialog}
      aria-label={label}
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      {children}
    </motion.dialog>
  )
}
