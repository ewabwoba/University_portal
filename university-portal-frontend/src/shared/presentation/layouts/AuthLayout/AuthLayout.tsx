import type { ReactNode } from 'react';
import styles from './AuthLayout.module.css';

export interface AuthLayoutProps {
  readonly brand: string;
  readonly headline: string;
  readonly subline: string;
  readonly footer: string;
  readonly children: ReactNode;
}

/** Split-screen layout for signed-out pages: brand statement left, form card right. */
export function AuthLayout({ brand, headline, subline, footer, children }: AuthLayoutProps) {
  return (
    <div className={styles['shell']}>
      <aside className={styles['hero']}>
        <p className={styles['brand']}>{brand}</p>
        <div className={styles['statement']}>
          <h1 className={styles['headline']}>{headline}</h1>
          <p className={styles['subline']}>{subline}</p>
        </div>
      </aside>
      <main className={styles['panel']}>
        <div className={styles['card']}>{children}</div>
        <footer className={styles['footer']}>{footer}</footer>
      </main>
    </div>
  );
}
