import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Diálogo modal con el elemento nativo <dialog>: el navegador gestiona el foco (queda atrapado
 * dentro), el cierre con Esc y la devolución del foco al botón que lo abrió.
 * Se monta solo cuando está abierto y se desmonta al cerrar.
 */
export function Modal({ title, onClose, children }: ModalProps) {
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
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <div className="max-h-[90vh] overflow-y-auto p-6">
        <h2 id={titleId} className="mb-4 text-lg font-semibold text-slate-900">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
