import React from 'react'
import { useAuth } from '../../context/AuthContext'
import styles from './Message.module.css'

export default function Message({ message }) {
  const { email } = useAuth()
  const isUser = message.role === 'user'
  const initial = email ? email[0].toUpperCase() : 'U'

  return (
    <div className={`${styles.row} ${isUser ? styles.userRow : ''}`}>
      <div className={`${styles.avatar} ${isUser ? styles.userAvatar : styles.botAvatar}`}>
        {isUser ? initial : 'AI'}
      </div>

      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.botBubble} ${message.error ? styles.errorBubble : ''}`}>
        {message.streaming
          ? <TypingDots />
          : <span className={styles.text}>{message.content}</span>
        }
      </div>
    </div>
  )
}

function TypingDots() {
  return (
    <div className={styles.typing}>
      <span className={styles.dot} />
      <span className={styles.dot} />
      <span className={styles.dot} />
    </div>
  )
}