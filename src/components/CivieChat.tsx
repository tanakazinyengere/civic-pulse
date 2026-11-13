import { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const quickReplies = [
  { key: 'civie.q1', responseKey: 'civie.a1' },
  { key: 'civie.q2', responseKey: 'civie.a2' },
  { key: 'civie.q3', responseKey: 'civie.a3' },
];

const getResponse = (text: string, t: (key: string) => string) => {
  const normalized = text.toLowerCase().trim();
  if (/(report|speak|signaler|rapport|ripoti|xela|bika|إبلاغ)/i.test(normalized)) return t('civie.a1');
  if (/(civic pulse|what is|qu'est|nini|yintoni|ما هو)/i.test(normalized)) return t('civie.a2');
  if (/(vote|upvote|advocacy|soutien|kura|vowuta|تصويت)/i.test(normalized)) return t('civie.a3');
  return t('civie.fallback');
};

const CivieChat = () => {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', content: t('civie.welcome') },
  ]);
  const [input, setInput] = useState('');

  useEffect(() => {
    setMessages((current) =>
      current.length === 1 && current[0].id === 'welcome'
        ? [{ ...current[0], content: t('civie.welcome') }]
        : current
    );
  }, [t]);

  const sendMessage = (text: string, response?: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content: text.trim() };
    const botMsg: Message = {
      id: `b-${Date.now()}`,
      role: 'assistant',
      content: response || getResponse(text, t),
    };
    setMessages((current) => [...current, userMsg, botMsg]);
    setInput('');
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            className="fixed bottom-20 left-3 right-3 z-[9998] flex max-h-[min(60vh,32rem)] flex-col overflow-hidden rounded-2xl border bg-card shadow-xl sm:left-4 sm:right-auto sm:w-96"
            role="dialog"
            aria-label="Civie"
          >
            <div className="flex items-center justify-between bg-foreground px-4 py-3 text-background">
              <div className="flex items-center gap-2">
                <BrandMark className="h-4 w-4 text-[hsl(var(--civic-cyan))]" />
                <div>
                  <p className="text-sm font-semibold">Civie</p>
                  <p className="text-[10px] text-background/60">{t('civie.sidekick', { app: t('app.name') })}</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-background/60 transition-colors hover:text-background"
                aria-label={t('common.close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-[180px] flex-1 space-y-3 overflow-y-auto overscroll-contain p-3">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-primary text-primary-foreground'
                        : 'rounded-bl-sm bg-muted text-foreground'
                    }`}
                  >
                    {msg.content.split('**').map((part, index) =>
                      index % 2 === 1 ? <strong key={index}>{part}</strong> : <span key={index}>{part}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {messages.length <= 2 && (
              <div className="flex flex-wrap gap-1 px-3 pb-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply.key}
                    onClick={() => sendMessage(t(reply.key), t(reply.responseKey))}
                    className="rounded-full border bg-muted/50 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    {t(reply.key)}
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2 border-t p-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage(input)}
                placeholder={t('civie.placeholder')}
                className="min-w-0 flex-1 rounded-lg bg-muted/50 px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
                aria-label={t('civie.placeholder')}
              />
              <Button
                onClick={() => sendMessage(input)}
                size="icon"
                disabled={!input.trim()}
                className="shrink-0"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(!open)}
        className="civie-launcher fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[9998] flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-[transform,bottom] hover:scale-105"
        aria-label={open ? t('common.close') : t('civie.open')}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </>
  );
};

export default CivieChat;
