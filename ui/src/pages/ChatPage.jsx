import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiNewChat, apiChatList, apiLoadChat, apiUpload, apiAsk } from '../utils/api'
import Sidebar from '../components/layout/Sidebar'
import TopBar  from '../components/layout/TopBar'
import ChatWindow from '../components/chat/ChatWindow'
import MessageInput from '../components/chat/MessageInput'
import EmptyState from '../components/chat/EmptyState'
import styles from './ChatPage.module.css'

export default function ChatPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const { chatId } = useParams()

  const [chats, setChats]               = useState([])
  const [currentChatId, setCurrentChatId] = useState(null)
  const [messages, setMessages]         = useState([])
  const [title, setTitle]               = useState('Select or start a chat')
  const [uploadedFile, setUploadedFile] = useState(null)
  const [uploading, setUploading]       = useState(false)
  const [streaming, setStreaming]       = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    loadChatList()
  }, [])

  useEffect(() => {
    if (!chatId) {
      setCurrentChatId(null)
      setMessages([])
      setTitle('Select or start a chat')
      return
    }

    handleLoadChat(chatId)
  }, [chatId])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function loadChatList() {
    try {
      const data = await apiChatList(token)
      setChats(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error('Chat list error:', e)
    }
  }

  async function handleNewChat() {
    try {
      const data = await apiNewChat(token)
      setCurrentChatId(data.chatId)
      setMessages([])
      setTitle('New conversation')
      await loadChatList()
      navigate(`/c/${data.chatId}`)
    } catch (e) {
      console.error('New chat error:', e)
    }
  }

  async function handleLoadChat(chatId) {
    try {
      const data = await apiLoadChat(token, chatId)
      setCurrentChatId(chatId)
      setMessages(Array.isArray(data) ? data : [])
      setTitle('Conversation')
      await loadChatList()
    } catch (e) {
      console.error('Load chat error:', e)
      setCurrentChatId(null)
      setMessages([])
      setTitle('Select or start a chat')
      navigate('/', { replace: true })
    }
  }

  function handleSelectChat(nextChatId) {
    navigate(`/c/${nextChatId}`)
  }

  async function handleFileSelect(file) {
    setUploading(true)
    try {
      await apiUpload(token, file)
      setUploadedFile(file)
    } catch (e) {
      console.error('Upload error:', e)
      alert('Upload failed: ' + e.message)
    } finally {
      setUploading(false)
    }
  }

  function handleFileClear() {
    setUploadedFile(null)
  }

  async function handleSend(query) {
    if (!query.trim() || streaming) return

    const userMsg = { role: 'user', content: query }
    setMessages(prev => [...prev, userMsg])
    setTitle(query.length > 42 ? query.slice(0, 42) + '…' : query)
    setStreaming(true)

    const botMsg = { role: 'assistant', content: '', streaming: true }
    setMessages(prev => [...prev, botMsg])

    try {
      const res = await apiAsk(token, query, currentChatId)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let result = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        result += decoder.decode(value)
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'assistant', content: result, streaming: false }
          return updated
        })
      }

      await loadChatList()
    } catch (e) {
      console.error('Ask error:', e)
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Something went wrong. Please try again.',
          error: true
        }
        return updated
      })
    } finally {
      setStreaming(false)
    }
  }

  const hasMessages = messages.length > 0

  return (
    <div className={styles.layout}>
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
      />
      <div className={styles.main}>
        <TopBar title={title} />

        {hasMessages
          ? <ChatWindow messages={messages} chatEndRef={chatEndRef} />
          : <EmptyState onChipClick={handleSend} />
        }

        <MessageInput
          onSend={handleSend}
          onFileSelect={handleFileSelect}
          onFileClear={handleFileClear}
          uploadedFile={uploadedFile}
          uploading={uploading}
          streaming={streaming}
        />
      </div>
    </div>
  )
}
