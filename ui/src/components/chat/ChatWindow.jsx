import React from 'react'
import Message from './Message'
import styles from './ChatWindow.module.css'

export default function ChatWindow({ messages, chatEndRef }) {
  return (
    <div className={styles.window}>
      {messages.map((msg, i) => (
        <Message key={i} message={msg} />
      ))}
      <div ref={chatEndRef} />
    </div>
  )
}