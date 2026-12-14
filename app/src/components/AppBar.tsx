import { Link } from 'react-router-dom'
import './AppBar.css'

interface Props {
  title: string
  meta?: string
  backTo?: string
  onBack?: () => void
}

export function AppBar({ title, meta, backTo, onBack }: Props) {
  const showBack = Boolean(backTo || onBack)

  return (
    <header className={`appbar${showBack ? ' appbar--back' : ''}`}>
      {showBack ? (
        backTo ? (
          <Link className="appbar__back" to={backTo} aria-label="返回">
            ←
          </Link>
        ) : (
          <button
            type="button"
            className="appbar__back"
            aria-label="返回"
            onClick={onBack}
          >
            ←
          </button>
        )
      ) : null}
      <h1 className="appbar__title">{title}</h1>
      {meta ? <span className="appbar__meta">{meta}</span> : <span className="appbar__spacer" />}
    </header>
  )
}
