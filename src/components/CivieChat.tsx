import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const quickReplies = [
  'How do I report an issue?',
  'What is CivicPulse?',
  'How does voting work?',
];

const botResponses: Record<string, string> = {
  'how do i report an issue?': "Tap the **+ Report** button in the header or the floating button on mobile. Fill in the details, add photos with GPS location, and submit! Your community will see it immediately on the map. 🗺️",
  'what is civicpulse?': "**CivicPulse** is a community-powered platform where citizens report local issues like potholes, sewage bursts, and water outages. Your community votes to prioritize what matters most, and municipalities respond directly. 🏙️",
  'how does voting work?': "Use **▲** to upvote issues you think are important, and **▼** to downvote. The more upvotes an issue gets, the higher priority it becomes! You can also **⟲ repost** issues to spread awareness. 📊",
};

const getResponse = (input: string): string => {
  const lower = input.toLowerCase().trim();
  for (const [key, val] of Object.entries(botResponses)) {
    if (lower.includes(key.split(' ').slice(0, 3).join(' ')) || lower === key) return val;
  }
  return "Thanks for your message! I'm **Civie**, your CivicPulse assistant. I can help you with reporting issues, understanding how voting works, or navigating the app. Try asking me one of the quick questions! 😊";
};

const CivieChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', content: "Hi! I'm **Civie** 👋, your CivicPulse assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content: text.trim() };
    const botMsg: Message = { id: `b-${Date.now()}`, role: 'assistant', content: getResponse(text) };
    setMessages((m) => [...m, userMsg, botMsg]);
    setInput('');
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-20 left-4 z-[9998] w-80 sm:w-96 bg-card border rounded-xl shadow-xl overflow-hidden flex flex-col"
            style={{ maxHeight: '60vh' }}
          >
            {/* Header */}
            <div className="civic-gradient px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">🤖</span>
                <div>
                  <p className="text-sm font-semibold text-primary-foreground">Civie</p>
                  <p className="text-[10px] text-primary-foreground/60">CivicPulse Assistant</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-primary-foreground/60 hover:text-primary-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[200px]">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm'
                    }`}
                  >
                    {msg.content.split('**').map((part, i) =>
                      i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick replies */}
            {messages.length <= 2 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-[11px] px-2.5 py-1 rounded-full border bg-muted/50 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="border-t p-2 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
                placeholder="Ask Civie..."
                className="flex-1 bg-muted/50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring text-foreground placeholder:text-muted-foreground"
              />
              <Button onClick={() => sendMessage(input)} size="icon" disabled={!input.trim()} className="shrink-0">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 left-4 z-[9998] w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </>
  );
};

export default CivieChat;
