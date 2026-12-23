import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MoreHorizontal, Pencil, Pause, Play, Trash2 } from 'lucide-react'

const MENU_WIDTH = 176
const ESTIMATED_MENU_HEIGHT = 136

function MonitorActionsMenu({ monitor, onEdit, onPause, onResume, onDelete }) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const isPaused = monitor.status === 'paused'

  const updatePosition = () => {
    const button = buttonRef.current
    if (!button) return

    const rect = button.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const openUpward = spaceBelow < ESTIMATED_MENU_HEIGHT && rect.top > ESTIMATED_MENU_HEIGHT

    const top = openUpward
      ? rect.top - ESTIMATED_MENU_HEIGHT - 6
      : rect.bottom + 6
    const left = Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8))

    setPosition({ top, left })
  }

  const handleToggle = () => {
    if (!open) {
      updatePosition()
    }
    setOpen((prev) => !prev)
  }

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event) => {
      if (
        buttonRef.current?.contains(event.target) ||
        menuRef.current?.contains(event.target)
      ) {
        return
      }
      setOpen(false)
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    const handleScrollOrResize = () => {
      setOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScrollOrResize, true)
    window.addEventListener('resize', handleScrollOrResize)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScrollOrResize, true)
      window.removeEventListener('resize', handleScrollOrResize)
    }
  }, [open])

  const handleAction = (callback) => {
    setOpen(false)
    callback(monitor)
  }

  return (
    <div className="inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${monitor.name}`}
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-transparent hover:border-[var(--border)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <MoreHorizontal size={17} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
            className="fixed rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-xl py-1 z-50"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onEdit)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Pencil size={14} className="text-[var(--text-muted)]" />
              <span>Edit monitor</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(isPaused ? onResume : onPause)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              {isPaused ? (
                <>
                  <Play size={14} className="text-[var(--success)]" />
                  <span>Resume checks</span>
                </>
              ) : (
                <>
                  <Pause size={14} className="text-[var(--warning)]" />
                  <span>Pause checks</span>
                </>
              )}
            </button>

            <div className="my-1 border-t border-[var(--border)]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onDelete)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
            >
              <Trash2 size={14} />
              <span>Delete monitor</span>
            </button>
          </div>,
          document.body
        )}
    </div>
  )
}

export default MonitorActionsMenu
