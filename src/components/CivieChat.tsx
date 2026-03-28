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
  'How do I voice a concern?',
  'What is CivicPulse?',
  'How does advocacy work?',
];

const botResponses: Record<string, string> = {
  'how do i voice a concern?': "Tap the **Voice Concern** button in the header or the floating button on mobile. Share what's happening in your community, add geotagged photos, and collaborate with neighbors to drive change! 🗺️",
  'what is civicpulse?': "**CivicPulse** is a civic advocacy platform where community members voice concerns, collaborate on solutions, and advocate for change. Together, you amplify what matters most and hold municipalities accountable. 🏙️",
  'how does advocacy work?': "Use **▲** to amplify concerns you care about, and **▼** to deprioritize. The more support a concern gets, the louder the community voice! You can also **⟲ repost** to spread awareness across your network. 📊",
};

const getResponse = (input: string): string => {
  const lower = input.toLowerCase().trim();
  for (const [key, val] of Object.entries(botResponses)) {
    if (lower.includes(key.split(' ').slice(0, 3).join(' ')) || lower === key) return val;
  }
  return "Thanks for your message! I'm **Civie**, your CivicPulse assistant. I can help you voice concerns, understand how civic advocacy works, or navigate the platform. Try asking me one of the quick questions! 😊";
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
