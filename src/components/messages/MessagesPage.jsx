import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { toast } from 'react-hot-toast'
import { FaArrowLeft, FaPaperPlane, FaComments, FaRunning, FaTools, FaHourglassHalf } from 'react-icons/fa'
import { useGetThreadsQuery, useGetMessagesQuery, useSendMessageMutation } from '../../redux/services/messageApi'
import useLiveUpdates from '../../hooks/useLiveUpdates'

/**
 * One Messages page for customers, runners and providers.
 * Every errand / service booking with someone assigned is a conversation.
 * Open a specific one with ?thread=<errand or service request id>.
 */
const time = (d) => {
  if (!d) return ''
  const date = new Date(d)
  const today = new Date()
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

export default function MessagesPage() {
  const { user } = useSelector((s) => s.auth)
  const me = String(user?._id || user?.id || '')
  const role = user?.role
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('thread')
  const select = (id) => setParams(id ? { thread: id } : {}, { replace: false })

  const { data: threads = [], isLoading, refetch: refetchThreads } = useGetThreadsQuery(undefined, { pollingInterval: 20000, refetchOnFocus: true })
  const selected = threads.find((t) => t.id === selectedId) || null
  const canOpen = !!selected?.canMessage
  const { data: messages = [], refetch: refetchMessages, isFetching } = useGetMessagesQuery(selectedId, {
    skip: !selectedId || !canOpen,
    pollingInterval: 15000,
  })
  const [sendMessage, { isLoading: sending }] = useSendMessageMutation()
  const [text, setText] = useState('')
  const endRef = useRef(null)

  // New messages arrive live (and the list re-sorts)
  useLiveUpdates(['new-message'], (name, data) => {
    refetchThreads()
    if (data?.bookingId && String(data.bookingId) === String(selectedId)) refetchMessages()
  }, { rooms: selectedId ? [{ type: 'booking', id: selectedId }] : [] })

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, selectedId])

  const send = async (e) => {
    e.preventDefault()
    const content = text.trim()
    if (!content || !selectedId) return
    try {
      await sendMessage({ bookingId: selectedId, content }).unwrap()
      setText('')
      refetchMessages()
      refetchThreads()
    } catch (error) {
      toast.error(error.data?.message || 'Message not sent')
    }
  }

  const detailPath = (t) =>
    role === 'customer'
      ? t.kind === 'errand' ? `/customer/errand/${t.id}` : `/customer/service-request/${t.id}`
      : role === 'provider' ? `/provider/job/${t.id}` : `/errand-runner/job/${t.id}`

  const emptyText =
    role === 'customer'
      ? 'Once a runner or provider accepts one of your errands or bookings, you can message them here.'
      : role === 'provider'
      ? 'Once a customer books you, you can message them here.'
      : 'Once you accept an errand, you can message the customer here.'

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-text mb-4">Messages</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {/* Conversations */}
        <div className={`card md:col-span-1 p-2 md:p-4 ${selectedId ? 'hidden md:block' : ''}`} data-testid="thread-list">
          {isLoading ? (
            <div className="skeleton h-32 rounded-xl" />
          ) : threads.length === 0 ? (
            <div className="text-center py-10 px-4">
              <FaComments className="text-3xl text-text-lighter mx-auto mb-3" />
              <p className="text-sm text-text-light">{emptyText}</p>
            </div>
          ) : (
            <div className="space-y-1 max-h-[70vh] overflow-y-auto">
              {threads.map((t) => (
                <button
                  key={t.id}
                  onClick={() => select(t.id)}
                  data-testid="thread"
                  className={`w-full text-left p-3 rounded-lg transition-colors ${t.id === selectedId ? 'bg-primary/10' : 'hover:bg-gray-50'} ${t.canMessage ? '' : 'opacity-70'}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                      {t.kind === 'errand' ? <FaRunning /> : <FaTools />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-text truncate">{t.otherName || (t.waitingFor === 'runner' ? 'Waiting for a runner' : 'Waiting for a provider')}</p>
                        <span className="text-xs text-text-lighter flex-shrink-0">{t.lastMessage ? time(t.lastMessage.at) : ''}</span>
                      </div>
                      <p className="text-xs text-text-lighter truncate">{t.title}{t.ref ? ` · #${t.ref}` : ''}</p>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-text-light truncate">
                          {t.lastMessage ? `${t.lastMessage.mine ? 'You: ' : ''}${t.lastMessage.content}` : t.canMessage ? 'Say hello 👋' : 'You can message once someone accepts'}
                        </p>
                        {t.unread > 0 && <span className="bg-primary text-white text-xs rounded-full px-2 py-0.5 flex-shrink-0">{t.unread}</span>}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Conversation */}
        <div className={`card md:col-span-2 flex flex-col min-h-[60vh] ${selectedId ? '' : 'hidden md:flex'}`} data-testid="conversation">
          {!selectedId ? (
            <div className="flex-1 flex items-center justify-center text-center text-text-light p-6">
              <div>
                <FaComments className="text-4xl text-text-lighter mx-auto mb-3" />
                <p>Choose a conversation</p>
              </div>
            </div>
          ) : !selected && !isLoading ? (
            <div className="flex-1 flex items-center justify-center text-center text-text-light p-6">
              <div>
                <p>This conversation isn't available.</p>
                <button onClick={() => select(null)} className="text-primary hover:underline mt-2">Back to messages</button>
              </div>
            </div>
          ) : selected ? (
            <>
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3 mb-3">
                <button onClick={() => select(null)} className="md:hidden text-text-light p-1" aria-label="Back">
                  <FaArrowLeft />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-text truncate">{selected.otherName || 'Not assigned yet'}</p>
                  <p className="text-xs text-text-light truncate">{selected.title}{selected.ref ? ` · #${selected.ref}` : ''}</p>
                </div>
                <Link to={detailPath(selected)} className="text-sm text-primary hover:underline flex-shrink-0">View job</Link>
              </div>

              {!selected.canMessage ? (
                <div className="flex-1 flex items-center justify-center text-center p-6" data-testid="conversation-waiting">
                  <div>
                    <FaHourglassHalf className="text-3xl text-yellow-500 mx-auto mb-3" />
                    <p className="text-text-light">You can message your {selected.waitingFor} as soon as one accepts.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto space-y-2 max-h-[55vh] pr-1" data-testid="message-list">
                    {messages.length === 0 && !isFetching ? (
                      <p className="text-center text-text-light text-sm py-10">No messages yet — say hello 👋</p>
                    ) : (
                      messages.map((m) => {
                        const mine = String(m.senderId?._id || m.senderId) === me
                        return (
                          <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-2xl px-3 py-2 ${mine ? 'bg-primary text-white rounded-br-sm' : 'bg-gray-100 text-text rounded-bl-sm'}`} data-testid="message">
                              <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
                              <p className={`text-[10px] mt-0.5 ${mine ? 'text-white/70' : 'text-text-lighter'}`}>{time(m.createdAt)}</p>
                            </div>
                          </div>
                        )
                      })
                    )}
                    <div ref={endRef} />
                  </div>
                  <form onSubmit={send} className="flex gap-2 pt-3 mt-3 border-t border-gray-100">
                    <input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      maxLength={1000}
                      placeholder="Type a message…"
                      className="input-field flex-1"
                      data-testid="message-input"
                    />
                    <button type="submit" disabled={sending || !text.trim()} className="btn-primary px-4 disabled:opacity-50" aria-label="Send" data-testid="message-send">
                      <FaPaperPlane />
                    </button>
                  </form>
                </>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
