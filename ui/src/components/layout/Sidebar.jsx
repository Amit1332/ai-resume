import React from 'react'
import { useAuth } from '../../context/AuthContext'
import styles from './Sidebar.module.css'

export default function Sidebar({ chats, currentChatId, onNewChat, onSelectChat }) {
  const { email, logout } = useAuth()
  const initial = email ? email[0].toUpperCase() : '?'

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logoIcon}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M7.5 1L13 4.5V11L7.5 14L2 11V4.5L7.5 1Z" stroke="white" strokeWidth="1.3" strokeLinejoin="round"/>
            <circle cx="7.5" cy="7.5" r="2" fill="white"/>
          </svg>
        </div>
        <span className={styles.logoText}>ResumeAI</span>
      </div>

      <button className={styles.newBtn} onClick={onNewChat}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M6.5 2v9M2 6.5h9" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
        New conversation
      </button>

      <p className={styles.sectionLabel}>Recents</p>

      <div className={styles.chatList}>
        {chats.length === 0
          ? <p className={styles.empty}>No conversations yet</p>
          : chats.map((c, i) => (
              <button
                key={c.chatId}
                className={`${styles.chatItem} ${c.chatId === currentChatId ? styles.active : ''}`}
                onClick={() => onSelectChat(c.chatId)}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 2a.5.5 0 01.5-.5h9a.5.5 0 01.5.5V8a.5.5 0 01-.5.5H4L1 11V2z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"/>
                </svg>
                <span>Chat {i + 1}</span>
              </button>
            ))
        }
      </div>

      <div className={styles.footer}>
        <div className={styles.userPill}>
          <div className={styles.avatar}>{initial}</div>
          <div className={styles.userInfo}>
            <span className={styles.userEmail}>{email}</span>
            <small>Free plan</small>
          </div>
          <button className={styles.logoutBtn} onClick={logout} title="Sign out">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 2H2.5A.5.5 0 002 2.5v9a.5.5 0 00.5.5H5M9.5 4.5L12 7l-2.5 2.5M12 7H5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  )
}