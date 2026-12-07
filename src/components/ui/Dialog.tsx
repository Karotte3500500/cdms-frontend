import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import './ui.css'

interface DialogProps {
  open: boolean
  title: string
  description?: string
  children: ReactNode
  onClose: () => void
}

export function Dialog({ open, title, description, children, onClose }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="ui-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return

        const bounds = event.currentTarget.getBoundingClientRect()
        const outside = event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom
        if (outside) onClose()
      }}
    >
      <div className="ui-dialog__header">
        <h2 className="ui-dialog__title" id={titleId}>{title}</h2>
        <button className="ui-dialog__close" type="button" onClick={onClose}>閉じる</button>
      </div>
      {description && <p className="ui-dialog__description" id={descriptionId}>{description}</p>}
      {children}
    </dialog>
  )
}
