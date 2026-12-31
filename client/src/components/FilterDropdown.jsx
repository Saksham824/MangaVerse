import { useEffect, useId, useRef, useState } from 'react'
import './FilterDropdown.css'

export default function FilterDropdown({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const optionRefs = useRef([])
  const typeahead = useRef('')
  const typeaheadTimer = useRef(null)
  const menuId = `filter-menu-${useId()}`
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value))
  const selectedOption = options[selectedIndex]

  useEffect(() => {
    if (!open) return undefined

    const frame = requestAnimationFrame(() => optionRefs.current[activeIndex]?.focus())
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerdown', closeOnOutsideClick)
    }
  }, [open, activeIndex])

  useEffect(() => () => clearTimeout(typeaheadTimer.current), [])

  const openMenu = (index = selectedIndex) => {
    setActiveIndex(index)
    setOpen(true)
  }

  const selectOption = (option) => {
    onChange(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const focusOption = (index) => {
    const nextIndex = (index + options.length) % options.length
    setActiveIndex(nextIndex)
    optionRefs.current[nextIndex]?.focus()
  }

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu()
    }
  }

  const handleOptionKeyDown = (event, index) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusOption(index + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusOption(index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusOption(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusOption(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      selectOption(options[index])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      typeahead.current += event.key.toLocaleLowerCase()
      clearTimeout(typeaheadTimer.current)
      typeaheadTimer.current = setTimeout(() => { typeahead.current = '' }, 700)
      const start = index + 1
      const match = [...options.slice(start), ...options.slice(0, start)]
        .find((option) => option.label.toLocaleLowerCase().startsWith(typeahead.current))
      if (match) focusOption(options.indexOf(match))
    }
  }

  return (
    <div className={`filter-dropdown ${open ? 'is-open' : ''}`} ref={rootRef}>
      <button
        ref={triggerRef}
        className={`filter-dropdown-trigger ${value ? 'has-value' : ''}`}
        type="button"
        aria-label={`${label}: ${selectedOption.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => open ? setOpen(false) : openMenu()}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="filter-dropdown-icon" aria-hidden="true">{label === 'Genre' ? '✦' : '▤'}</span>
        <span className="filter-dropdown-copy">
          <span className="filter-dropdown-caption">{label}</span>
          <span className="filter-dropdown-value">{selectedOption.label}</span>
        </span>
        <svg className="filter-dropdown-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m7 10 5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div className="filter-dropdown-menu" id={menuId} role="listbox" aria-label={`Choose ${label.toLowerCase()}`}>
          <div className="filter-dropdown-menu-heading">
            <span>CHOOSE {label.toUpperCase()}</span>
            <span>{options.length} options</span>
          </div>
          <div className="filter-dropdown-options">
            {options.map((option, index) => (
              <div
                key={option.value || 'all'}
                ref={(element) => { optionRefs.current[index] = element }}
                className={`filter-dropdown-option ${value === option.value ? 'is-selected' : ''} ${activeIndex === index ? 'is-active' : ''}`}
                role="option"
                aria-selected={value === option.value}
                tabIndex={activeIndex === index ? 0 : -1}
                onClick={() => selectOption(option)}
                onFocus={() => setActiveIndex(index)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span>{option.label}</span>
                {value === option.value && (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="m4 10 4 4 8-8" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
