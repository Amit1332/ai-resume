import React, { useState, useRef } from 'react'
import styles from './MessageInput.module.css'

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

export default function MessageInput({
  onSend,
  onFileSelect,
  onFileClear,
  uploadedFile,
  uploading,
  streaming,
}) {
  const [text, setText] = useState('')
  const fileRef = useRef(null)

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    if (!text.trim() || streaming) return
    onSend(text.trim())
    setText('')
  }

  function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return
    onFileSelect(file)
    e.target.value = ''
  }

  const canSend = text.trim().length > 0 && !streaming

  return (
    <div className={styles.area}>

      {/* File badge */}
      {uploadedFile && (
        <div className={styles.fileBadge}>
          <div className={styles.fileIcon}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M3 1.5h5l3 3v7a.5.5 0 01-.5.5h-7a.5.5 0 01-.5-.5v-10a.5.5 0 01.5-.5z" stroke="white" strokeWidth="1.1"/>
              <path d="M8 1.5v3h3" stroke="white" strokeWidth="1.1"/>
            </svg>
          </div>
          <div className={styles.fileInfo}>
            <span className={styles.fileName}>{uploadedFile.name}</span>
            <span className={styles.fileSize}>{formatBytes(uploadedFile.size)}</span>
          </div>
          <button className={styles.fileRemove} onClick={onFileClear} title="Remove file">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      )}

      {/* Uploading indicator */}
      {uploading && (
        <div className={styles.uploadingBar}>
          <span className={styles.uploadSpinner} />
          Uploading document…
        </div>
      )}

      {/* Input row */}
      <div className={styles.inputWrapper}>

        {/* + Upload button */}
        <label className={styles.uploadBtn} title="Upload resume or document">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M7.5 2v11M2 7.5h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleFileChange}
          />
        </label>

        {/* Text input */}
        <textarea
          className={styles.input}
          placeholder="Ask anything about your resume…"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={streaming}
        />

        {/* Send button */}
        <button
          className={styles.sendBtn}
          onClick={submit}
          disabled={!canSend}
          title="Send message"
        >
          {streaming
            ? <span className={styles.sendSpinner} />
            : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M12.5 7L2 2l2.5 5L2 12l10.5-5z" fill="white"/>
              </svg>
            )
          }
        </button>

      </div>

      <p className={styles.hint}>
        ResumeAI can make mistakes. Review important information.
      </p>
    </div>
  )
}