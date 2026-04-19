import React from 'react'
import styles from './EmptyState.module.css'

const CHIPS = [
  'Analyze my resume strengths',
  'What jobs fit my profile?',
  'How can I improve my resume?',
  'Write a summary for my resume',
  'Rate my resume out of 10',
  'What skills am I missing?',
]

export default function EmptyState({ onChipClick }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <rect x="3" y="5" width="22" height="16" rx="3" stroke="#484f58" strokeWidth="1.5"/>
          <path d="M8 11h12M8 15h7" stroke="#484f58" strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M14 21v3M11 24h6" stroke="#484f58" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>

      <h2 className={styles.heading}>AI Resume Assistant</h2>
      <p className={styles.sub}>
        Upload your resume and ask anything — skills analysis,<br />
        job fit, improvements, rewrites, and more.
      </p>

      <div className={styles.chips}>
        {CHIPS.map(chip => (
          <button
            key={chip}
            className={styles.chip}
            onClick={() => onChipClick(chip)}
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  )
}