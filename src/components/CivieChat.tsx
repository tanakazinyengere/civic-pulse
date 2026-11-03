import { useState } from 'react';
import { MessageCircle, X, Send, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const quickReplies = [
  'How do I speak up?',
  'What is Civic Pulse?',
  'How does advocacy work?',
];

const botResponses: Record<string, string> = {
  'how do i speak up?': "Hit the **Speak Up!** button at the top — snap a pic, drop a pin, and your community will see it instantly. The more people rally behind it, the faster things get fixed.",
  'what is Civic Pulse?': "**Civic Pulse** is where everyday heroes like you power real change. Spot something? Say something. Rally your crew. Watch it get fixed. That's the vibe — real people, real impact.",
  'how does advocacy work?': "Use the upvote button to amplify concerns you back, and the downvote button to cool things down. The hotter the issue, the louder the signal. You earn points, level up, and unlock badges as a civic hero.",
};

const getResponse = (input: string): string => {
  const lower = input.toLowerCase().trim();
  for (const [key, val] of Object.entries(botResponses)) {
    if (lower.includes(key.split(' ').slice(0, 3).join(' ')) || lower === key) return val;
  }
  return "Hey there! I'm **Civie** — your Civic Pulse sidekick. I can help you speak up, understand how civic advocacy works, or find your way around. Try one of the quick questions!";
};

const CivieChat = () => {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', content: t('civie.welcome') },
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
            <div className="civic-gradient px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[hsl(var(--civic-cyan))]" />
                <div>
                  <p className="text-sm font-semibold text-primary-foreground">Civie</p>
                  <p className="text-[10px] text-primary-foreground/60">{t('app.name')} Sidekick</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-primary-foreground/60 hover:text-primary-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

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
