import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import type { StaffMessage } from '../types/memory'
import { assetUrl } from '../utils/globe'
import { MemoryMedia } from './MemoryMedia'

export function StaffMessages({ messages }: { messages: StaffMessage[] }) {
  return (
    <section className="messages" aria-labelledby="messages-title">
      <div className="section-heading">
        <p className="eyebrow">Written across the years</p>
        <h2 id="messages-title">Messages from your RAH family</h2>
        <p>These sample cards are ready for authorized letters, photographs, voice notes, and videos.</p>
      </div>
      <div className="letter-grid">
        {messages.map((message, index) => (
          <motion.article
            className="letter-card"
            key={message.id}
            initial={{ opacity: 0, y: 25, rotate: index % 2 === 0 ? -1.5 : 1.5 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
          >
            <Heart size={21} aria-hidden="true" />
            {message.image && <img src={assetUrl(message.image)} alt={message.imageAlt ?? ''} loading="lazy" />}
            <p>{message.message}</p>
            <MemoryMedia {...message} title={message.contributor} />
            <footer><strong>{message.contributor}</strong><span>{message.role}</span></footer>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
