import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * 行内可编辑文字：点一下就改，改完自动存到 localStorage。
 * 空内容会退回原文，避免不小心把一句话删成空白。
 */
export default function Editable({
  value = '',
  onChange,
  className = '',
  placeholder = '点击写下…',
  multiline = false,
  as: Tag = 'span',
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!editing) setDraft(value)
  }, [value, editing])

  useLayoutEffect(() => {
    if (!editing || !inputRef.current) return
    const el = inputRef.current
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [editing])

  const commit = () => {
    const next = draft.trim()
    setEditing(false)
    if (next && next !== value) onChange?.(next)
    else setDraft(value)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      setDraft(value)
      setEditing(false)
    }
    if (e.key === 'Enter' && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      commit()
    }
  }

  if (editing) {
    return (
      <textarea
        ref={inputRef}
        className={`editable editable--input ${className}`}
        value={draft}
        rows={1}
        spellCheck={false}
        onChange={(e) => {
          setDraft(e.target.value)
          const el = e.currentTarget
          el.style.height = 'auto'
          el.style.height = `${el.scrollHeight}px`
        }}
        onBlur={commit}
        onKeyDown={onKeyDown}
      />
    )
  }

  return (
    <Tag
      className={`editable ${className}`}
      role="button"
      tabIndex={0}
      title="点击改写"
      onClick={() => setEditing(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setEditing(true)
        }
      }}
    >
      {value || <span className="editable__empty">{placeholder}</span>}
    </Tag>
  )
}
