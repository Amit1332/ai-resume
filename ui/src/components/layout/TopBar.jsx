import React from 'react'
import styles from './TopBar.module.css'

export default function TopBar({ title }) {
  return (
    <header className={styles.bar}>
      <span className={styles.title}>{title}</span>
      <div className={styles.badge}>
        <span className={styles.dot} />
        AI online
      </div>
    </header>
  )
}