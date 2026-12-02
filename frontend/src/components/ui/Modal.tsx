import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  /** Diálogo más estrecho para confirmaciones breves. */
  narrow?: boolean
  children: ReactNode
}

/**
 * Hoja modal centrada con el elemento nativo <dialog>: el navegador gestiona el foco (queda atrapado
 * dentro), el cierre con Esc y la devolución del foco al botón que lo abrió.
 * Se monta solo cuando está abierto y se desmonta al cerrar.
 */
export function Modal({ title, onClose, narrow = false, children }: ModalProps) {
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
      className={`centrado m-auto w-[calc(100%-2rem)] ${
        narrow ? 'max-w-sm' : 'max-w-lg'
      } rounded-[28px] bg-white p-0 text-tinta shadow-[0_24px_80px_rgba(0,0,0,0.22)] backdrop:bg-black/30 backdrop:backdrop-blur-sm`}
    >
      <div className="flex max-h-[90dvh] flex-col">
        <h2 id={titleId} className="px-8 pb-1 pt-8 text-center text-[1.375rem] font-semibold tracking-tight">
          {title}
        </h2>
        <div className="flex min-h-0 flex-1 flex-col px-8 pb-7 pt-4">{children}</div>
      </div>
    </dialog>
  )
}
