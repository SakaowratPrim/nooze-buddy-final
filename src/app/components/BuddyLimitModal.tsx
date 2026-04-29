import { motion, AnimatePresence } from "motion/react";
import { Users, AlertCircle } from "lucide-react";

interface BuddyLimitModalProps {
  show: boolean;
  currentCount: number;
  maxCount: number;
  onManageBuddies: () => void;
  onCancel: () => void;
}

export function BuddyLimitModal({
  show,
  currentCount,
  maxCount,
  onManageBuddies,
  onCancel,
}: BuddyLimitModalProps) {
  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200]"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              type: "spring",
              damping: 30,
              stiffness: 400,
            }}
            className="fixed bottom-0 left-0 right-0 z-[201]"
          >
            <div className="bg-white rounded-t-[28px] shadow-2xl max-w-[500px] mx-auto">
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-black/10 rounded-full" />
              </div>

              {/* Content */}
              <div className="px-6 pb-8 pt-4">
                {/* Icon */}
                <div className="w-16 h-16 rounded-full bg-[#f0e100]/20 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-[#f0e100]" strokeWidth={2} />
                </div>

                {/* Title */}
                <h2 className="font-['Manrope:Bold',sans-serif] font-bold text-[22px] text-[#180f2a] text-center mb-2">
                  Buddy Limit Reached
                </h2>

                {/* Count Badge */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <div className="bg-[#834dfb]/10 px-4 py-2 rounded-full flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#834dfb]" strokeWidth={2} />
                    <span className="font-['Manrope:Bold',sans-serif] font-bold text-[14px] text-[#834dfb]">
                      {currentCount}/{maxCount}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="font-['Manrope:Regular',sans-serif] text-[15px] text-[#180f2a]/70 text-center mb-6 leading-relaxed">
                  You've reached the maximum number of buddies. Remove one to accept this request.
                </p>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={onManageBuddies}
                    className="w-full bg-[#834dfb] hover:bg-[#7340e0] active:scale-[0.98] text-white font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] py-4 rounded-[16px] transition-all shadow-sm"
                  >
                    Manage Buddies
                  </button>
                  <button
                    onClick={onCancel}
                    className="w-full bg-transparent hover:bg-black/5 active:scale-[0.98] text-[#180f2a]/60 font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] py-3 rounded-[16px] transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
