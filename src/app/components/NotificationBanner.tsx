import { motion, AnimatePresence } from "motion/react";

interface NotificationBannerProps {
  show: boolean;
  username: string;
  onTap: () => void;
}

export function NotificationBanner({ show, username, onTap }: NotificationBannerProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -120, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -120, opacity: 0, scale: 0.95 }}
          transition={{
            type: "spring",
            damping: 30,
            stiffness: 400,
            mass: 0.8
          }}
          className="fixed top-3 left-1/2 transform -translate-x-1/2 z-[100] px-3 w-full max-w-[400px]"
        >
          <motion.button
            onClick={onTap}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-[#f8f8f8]/98 backdrop-blur-xl rounded-[18px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-black/[0.08] p-3.5 overflow-hidden relative"
          >
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />

            <div className="flex items-start gap-3 relative">
              {/* App Icon */}
              <div className="w-[42px] h-[42px] rounded-[11px] bg-gradient-to-br from-[#834dfb] to-[#6366f1] flex items-center justify-center flex-shrink-0 shadow-sm">
                <div className="flex flex-col font-['ABeeZee:Regular',sans-serif] items-center">
                  <span className="text-white text-[12px] leading-none">
                    <span className="font-['Miniver:Regular',sans-serif]">N</span>
                    <span className="font-['Michroma:Regular',sans-serif] text-[8px]">z</span>
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[12.5px] text-[#000000] tracking-[-0.01em]">
                    Nooze
                  </p>
                  <p className="font-['Manrope:Regular',sans-serif] text-[11px] text-[#86868b]">
                    now
                  </p>
                </div>
                <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px] text-[#000000] mb-0.5 leading-tight">
                  {username} wants to be your buddy
                </p>
                <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#86868b] leading-tight">
                  Tap to respond
                </p>
              </div>
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
