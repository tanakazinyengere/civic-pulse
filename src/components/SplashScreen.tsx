import { motion } from 'framer-motion';

const SplashScreen = () => (
  <motion.div
    initial={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.45, ease: 'easeInOut' }}
    className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#07111f] text-white"
  >
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,242,255,0.16),transparent_65%)]" />
      <div className="absolute left-1/2 top-1/2 h-[18rem] w-[18rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
    </div>

    <div className="relative flex flex-col items-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="relative flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-white/10 ring-1 ring-white/20 backdrop-blur-xl"
      >
        <motion.span
          className="absolute inset-0 rounded-[1.75rem] ring-2 ring-cyan-300/40"
          animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
        <svg viewBox="0 0 32 32" className="h-10 w-10" fill="none" aria-hidden="true">
          <path
            d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
            stroke="url(#splashGradient)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="splashGradient" x1="4" y1="10" x2="28" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00F2FF" />
              <stop offset="1" stopColor="#FFB020" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="mt-6 font-heading text-2xl font-bold tracking-tight"
        style={{ fontSize: 'clamp(1.35rem, 4vw, 1.75rem)' }}
      >
        Civic Pulse
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.32 }}
        className="mt-1 text-xs font-medium uppercase tracking-[0.22em] text-white/50"
      >
        Report it. Track it. Get it fixed.
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 h-1 w-32 overflow-hidden rounded-full bg-white/10"
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-amber-400"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.15, ease: 'easeInOut' }}
        />
      </motion.div>
    </div>
  </motion.div>
);

export default SplashScreen;
