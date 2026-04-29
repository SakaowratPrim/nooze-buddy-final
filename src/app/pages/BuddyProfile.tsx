import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Flame, Star, TrendingUp, Calendar, Clock, Trophy, BellOff, Trash2, CheckCircle, XCircle, Info } from "lucide-react";
import { motion } from "motion/react";
import { getBuddyProfile, getDayOfWeek, type BuddyStats } from "../utils/buddyProfile";
import { removeBuddy, getBuddies, isNewBuddy } from "../utils/buddyStorage";

export default function BuddyProfile() {
  const navigate = useNavigate();
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<BuddyStats | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (username) {
      setProfile(getBuddyProfile(username));

      // Check if this is a new buddy
      const buddies = getBuddies();
      const buddy = buddies.find(b => b.name === username);
      if (buddy) {
        setIsNew(isNewBuddy(buddy));
      }
    }
  }, [username]);

  const handleRemove = () => {
    if (confirm(`Remove ${username} from your buddies?`)) {
      if (username) {
        removeBuddy(username);
        navigate('/buddy', { replace: true });
      }
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
  };

  if (!profile) {
    return (
      <div className="bg-[#f2f1ec] size-full flex items-center justify-center">
        <p className="font-['Manrope:Regular',sans-serif] text-[14px] text-[#180f2a]/60">
          Loading...
        </p>
      </div>
    );
  }

  const successPercentage = Math.round(profile.successRate);

  return (
    <div className="bg-[#f2f1ec] relative size-full flex flex-col">
      {/* Header - Fixed */}
      <div className="flex-none h-[70px] flex items-center justify-between px-6 border-b border-black/5 bg-white">
        <button
          onClick={() => navigate('/buddy')}
          className="w-10 h-10 rounded-full bg-[#180f2a]/5 hover:bg-[#180f2a]/10 active:scale-95 flex items-center justify-center transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-[#180f2a]" strokeWidth={2} />
        </button>

        <h1 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
          Buddy Profile
        </h1>

        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-[100px]">
        <div className="max-w-[400px] mx-auto py-6 space-y-5">

          {/* New Buddy Notice */}
          {isNew && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#834dfb]/10 border-2 border-[#834dfb]/30 rounded-[20px] p-4"
            >
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-[#834dfb] flex-shrink-0" strokeWidth={2} />
                <div>
                  <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px] text-[#180f2a] mb-1">
                    New Buddy
                  </p>
                  <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/70">
                    Stats will be available from tomorrow onwards
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] p-6 shadow-sm border border-black/5"
          >
            <div className="flex items-center gap-4 mb-4">
              {/* Avatar */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#834dfb] to-[#6366f1] flex items-center justify-center shadow-lg">
                <span className="text-white text-[32px] font-['Manrope:Bold',sans-serif]">
                  {profile.username.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Name & Rank */}
              <div className="flex-1">
                <h2 className="font-['Manrope:Bold',sans-serif] font-bold text-[24px] text-[#180f2a] mb-1">
                  {profile.username}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-[20px]">{profile.rankIcon}</span>
                  <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px]" style={{ color: profile.rankColor }}>
                    {profile.rank}
                  </p>
                </div>
              </div>
            </div>

            {/* Points & Streak */}
            <div className="grid grid-cols-2 gap-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-[#834dfb]/10 to-[#6366f1]/10 rounded-[16px] p-4"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Star className="w-4 h-4 text-[#834dfb]" strokeWidth={2} />
                  <p className="font-['Manrope:Regular',sans-serif] text-[12px] text-[#180f2a]/60">
                    Points
                  </p>
                </div>
                <p className="font-['Manrope:Bold',sans-serif] font-bold text-[20px] text-[#180f2a]">
                  {profile.points.toLocaleString()}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 }}
                className={`bg-gradient-to-br rounded-[16px] p-4 ${
                  isNew
                    ? 'from-[#180f2a]/5 to-[#180f2a]/10'
                    : 'from-[#f0e100]/20 to-[#f59e0b]/20'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Flame className={`w-4 h-4 ${isNew ? 'text-[#180f2a]/40' : 'text-[#f59e0b]'}`} strokeWidth={2} />
                  <p className="font-['Manrope:Regular',sans-serif] text-[12px] text-[#180f2a]/60">
                    Streak
                  </p>
                </div>
                <p className={`font-['Manrope:Bold',sans-serif] font-bold text-[20px] ${
                  isNew ? 'text-[#180f2a]/40' : 'text-[#180f2a]'
                }`}>
                  {isNew ? '—' : `${profile.currentStreak} days`}
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* Stats */}
          {!isNew && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-[20px] p-5 shadow-sm border border-black/5"
            >
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-[#10b981]" strokeWidth={2} />
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
                  Statistics
                </h3>
              </div>

            <div className="space-y-4">
              {/* Success Rate */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60">
                    Success Rate
                  </p>
                  <p className="font-['Manrope:Bold',sans-serif] font-bold text-[14px] text-[#10b981]">
                    {successPercentage}%
                  </p>
                </div>
                <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${successPercentage}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-[#10b981] to-[#059669] rounded-full"
                  />
                </div>
              </div>

              {/* Longest Streak */}
              <div className="flex items-center justify-between p-3 bg-[#f5f3ff] rounded-[12px]">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#f59e0b]" strokeWidth={2} />
                  <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60">
                    Longest Streak
                  </p>
                </div>
                <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px] text-[#180f2a]">
                  {profile.longestStreak} days
                </p>
              </div>

              {/* Total Days */}
              <div className="flex items-center justify-between p-3 bg-[#f5f3ff] rounded-[12px]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#834dfb]" strokeWidth={2} />
                  <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60">
                    Total Days
                  </p>
                </div>
                <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px] text-[#180f2a]">
                  {profile.totalDays} days
                </p>
              </div>
            </div>
            </motion.div>
          )}

          {/* Week History */}
          {!isNew && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-[20px] p-5 shadow-sm border border-black/5"
            >
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-[#834dfb]" strokeWidth={2} />
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
                  Last 7 Days
                </h3>
              </div>

            <div className="grid grid-cols-7 gap-2">
              {profile.weekHistory.map((day, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className="flex flex-col items-center gap-2"
                >
                  <p className="font-['Manrope:Regular',sans-serif] text-[11px] text-[#180f2a]/50">
                    {getDayOfWeek(day.date)}
                  </p>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    day.awake ? 'bg-[#10b981]/10' : 'bg-[#ef4444]/10'
                  }`}>
                    {day.awake ? (
                      <CheckCircle className="w-5 h-5 text-[#10b981]" strokeWidth={2} />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#ef4444]" strokeWidth={2} />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
            </motion.div>
          )}

          {/* Insights */}
          {!isNew && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-[#834dfb]/10 to-[#6366f1]/10 rounded-[20px] p-5 border border-[#834dfb]/20"
            >
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-[#834dfb]" strokeWidth={2} />
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
                  Insights
                </h3>
              </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#834dfb] mt-2 flex-shrink-0" />
                <p className="font-['Manrope:Regular',sans-serif] text-[14px] text-[#180f2a]/80">
                  Usually wakes up at <span className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[#834dfb]">{profile.usualWakeTime}</span>
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#834dfb] mt-2 flex-shrink-0" />
                <p className="font-['Manrope:Regular',sans-serif] text-[14px] text-[#180f2a]/80">
                  Most active on <span className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[#834dfb]">{profile.mostActiveDay}</span>
                </p>
              </div>

              {profile.lastNote && (
                <div className="mt-4 pt-4 border-t border-[#834dfb]/20">
                  <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60 mb-2">
                    Latest note:
                  </p>
                  <p className="font-['Manrope:Medium',sans-serif] font-medium text-[14px] text-[#180f2a] italic">
                    "{profile.lastNote}"
                  </p>
                </div>
              )}
            </div>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: isNew ? 0.2 : 0.4 }}
            className="space-y-3"
          >
            <button
              onClick={handleToggleMute}
              className="w-full bg-white hover:bg-black/5 active:scale-[0.98] border border-black/10 rounded-[16px] p-4 flex items-center justify-between transition-all"
            >
              <div className="flex items-center gap-3">
                <BellOff className="w-5 h-5 text-[#180f2a]/60" strokeWidth={2} />
                <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[15px] text-[#180f2a]">
                  {isMuted ? 'Unmute Notifications' : 'Mute Notifications'}
                </p>
              </div>
              <div className={`w-12 h-6 rounded-full transition-all ${
                isMuted ? 'bg-[#834dfb]' : 'bg-black/10'
              }`}>
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-all mt-0.5 ${
                  isMuted ? 'ml-6' : 'ml-0.5'
                }`} />
              </div>
            </button>

            <button
              onClick={handleRemove}
              className="w-full bg-[#ef4444] hover:bg-[#dc2626] active:scale-[0.98] rounded-[16px] p-4 flex items-center justify-center gap-3 transition-all shadow-sm"
            >
              <Trash2 className="w-5 h-5 text-white" strokeWidth={2} />
              <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-white">
                Remove Buddy
              </p>
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
