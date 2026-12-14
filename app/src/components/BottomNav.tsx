import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const items = [
  { to: '/', label: '首页', end: true },
  { to: '/import', label: '导入', end: false },
  { to: '/settings', label: '设置', end: false },
] as const

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="主导航">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            isActive ? 'bottom-nav__item is-active' : 'bottom-nav__item'
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
