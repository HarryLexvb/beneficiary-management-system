import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  /** 'panel': panel lateral para formularios. 'center': diálogo breve centrado (confirmaciones). */
  variant?: 'panel' | 'center'
  children: ReactNode
}

const dialogStyles = {
  panel: 'panel m-0 ml-auto h-dvh max-h-none w-full max-w-full rounded-none shadow-2xl sm:max-w-md',
  center: 'centrado m-auto w-[calc(100%-2rem)] max-w-md rounded-xl shadow-2xl',
} as const

const bodyStyles = {
  panel: 'h-dvh',
  center: 'max-h-[90dvh]',
} as const

/**
 * Diálogo modal con el elemento nativo <dialog>: el navegador gestiona el foco (queda atrapado
 * dentro), el cierre con Esc y la devolución del foco al botón que lo abrió.
 * Se monta solo cuando está abierto y se desmonta al cerrar.
 */
export function Modal({ title, onClose, variant = 'center', children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  // Elemento que tenía el foco al abrir (el botón que abrió el diálogo), para devolvérselo al cerrar.
  const openerRef = useRef(document.activeElement)

  useEffect(() => {
    const dialog = dialogRef.current
    const opener = openerRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      // Al desmontarse, el navegador no devuelve el foco por sí solo. No se llama a dialog.close():
      // dispararía onClose y el padre cerraría el diálogo (p. ej. en el doble montaje de StrictMode).
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className={`${dialogStyles[variant]} bg-superficie p-0 text-tinta backdrop:bg-tinta/50`}
    >
      <div className={`flex flex-col ${bodyStyles[variant]}`}>
        <h2 id={titleId} className="px-6 pb-4 pt-6 font-display text-2xl font-bold tracking-tight">
          {title}
        </h2>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
      </div>
    </dialog>
  )
}
