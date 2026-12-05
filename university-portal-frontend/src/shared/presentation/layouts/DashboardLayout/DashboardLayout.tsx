import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from '../../components/Button';
import styles from './DashboardLayout.module.css';

export interface NavItem {
  readonly label: string;
  readonly path: string;
}

export interface DashboardLayoutProps {
  readonly brand: string;
  readonly navItems: readonly NavItem[];
  readonly userLabel: string;
  readonly signOutLabel: string;
  readonly onSignOut: () => void;
  readonly children: ReactNode;
}

/** Signed-in shell: navy sidebar (mustard marks the active item), top bar, content area. */
export function DashboardLayout({ brand, navItems, userLabel, signOutLabel, onSignOut, children }: DashboardLayoutProps) {
  return (
    <div className={styles['shell']}>
      <nav className={styles['sidebar']} aria-label="Main">
        <p className={styles['brand']}>{brand}</p>
        <ul className={styles['list']}>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end
                className={({ isActive }) => [styles['link'], isActive ? styles['active'] : ''].join(' ')}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles['main']}>
        <header className={styles['topbar']}>
          <span className={styles['user']}>{userLabel}</span>
          <Button variant="ghost" onClick={onSignOut}>{signOutLabel}</Button>
        </header>
        <div className={styles['content']}>{children}</div>
      </div>
    </div>
  );
}
