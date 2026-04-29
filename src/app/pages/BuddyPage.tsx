import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { Flame, Star, Coins, CheckCircle2, XCircle, Clock, Bell, AlertTriangle, AlertCircle, ChevronRight, Loader, X as XIcon, Calendar, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getRankFromPoints, getNextRank, getRankProgress } from "../utils/rankSystem";
import { getBuddies, addBuddy, isNewBuddy, removeBuddy, type Buddy } from "../utils/buddyStorage";
import { getUserProfile, recordWakeUpSuccess, recordWakeUpFailure } from "../utils/userProfile";
import { addWakeHistoryEntry } from "../utils/wakeHistory";
import { getPendingRequests, cancelPendingRequest, simulateAutoAccept, acceptRequest, type PendingRequest } from "../utils/pendingRequests";
import { getIncomingRequests, acceptIncomingRequest, declineIncomingRequest, simulateIncomingRequest, getTimeAgo, type IncomingRequest } from "../utils/incomingRequests";
import { NotificationBanner } from "../components/NotificationBanner";
import { BuddyLimitModal } from "../components/BuddyLimitModal";

const MAX_BUDDIES = 5;

export default function BuddyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const success = location.state?.success || false;
  const failed = location.state?.failed || false;
  const reason = location.state?.reason || '';

  // Get focused request from URL params
  const focusedRequestId = searchParams.get('requestId');
  const requestRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const [buddies, setBuddies] = useState<Buddy[]>([]);
  const [userProfile, setUserProfile] = useState(getUserProfile());
  const [earnedBonus, setEarnedBonus] = useState<number>(0);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([]);
  const [showAcceptedToast, setShowAcceptedToast] = useState(false);
  const [showDeclinedToast, setShowDeclinedToast] = useState(false);
  const [acceptedBuddyName, setAcceptedBuddyName] = useState("");
  const [removingRequestId, setRemovingRequestId] = useState<string | null>(null);
  const [addingBuddyName, setAddingBuddyName] = useState<string | null>(null);
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);

  // Notification demo state
  const [showNotification, setShowNotification] = useState(false);
  const [notificationUsername, setNotificationUsername] = useState("");
  const [notificationRequestId, setNotificationRequestId] = useState("");

  // Buddy limit state
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [pendingAcceptRequest, setPendingAcceptRequest] = useState<IncomingRequest | null>(null);
  const [isManagingBuddies, setIsManagingBuddies] = useState(false);
  const [removingBuddyIndex, setRemovingBuddyIndex] = useState<number | null>(null);

  useEffect(() => {
    setBuddies(getBuddies());
    setPendingRequests(getPendingRequests());
    setIncomingRequests(getIncomingRequests());

    // Demo: Show notification 3 seconds after page load (only if not coming from notification)
    if (!focusedRequestId) {
      const notificationTimer = setTimeout(() => {
        const usernames = ['Prim', 'Alex', 'Jordan', 'Taylor'];
        const randomUser = usernames[Math.floor(Math.random() * usernames.length)];

        // Add the request
        const newRequest = simulateIncomingRequest(randomUser);
        setIncomingRequests(getIncomingRequests());

        // Show notification
        setNotificationUsername(randomUser);
        setNotificationRequestId(newRequest.id);
        setShowNotification(true);

        // Auto-hide notification after 5 seconds
        setTimeout(() => setShowNotification(false), 5000);
      }, 3000);

      return () => clearTimeout(notificationTimer);
    }

    // Update user profile based on success/failure
    if (success) {
      const profile = recordWakeUpSuccess();
      setUserProfile(profile);

      // Calculate bonus
      let bonus = 0;
      if (profile.streak % 7 === 0) {
        bonus = 15;
      } else if (profile.streak % 3 === 0) {
        bonus = 5;
      }
      setEarnedBonus(bonus);

      // Record in history
      addWakeHistoryEntry({
        date: new Date().toISOString(),
        success: true,
        pointsEarned: 10 + bonus,
        streakAtTime: profile.streak,
        bonusEarned: bonus > 0 ? bonus : undefined,
      });
    } else if (failed) {
      const profile = recordWakeUpFailure();
      setUserProfile(profile);

      // Record in history
      addWakeHistoryEntry({
        date: new Date().toISOString(),
        success: false,
        pointsEarned: -15,
        streakAtTime: 0,
      });
    }

    // Listen for accepted requests
    const handleAccepted = (event: CustomEvent) => {
      const { requestId, targetName } = event.detail;

      // Animate pending removal
      setRemovingRequestId(requestId);

      setTimeout(() => {
        // Remove from pending
        acceptRequest(requestId);
        setPendingRequests(getPendingRequests());

        // Add to buddies with animation
        setAddingBuddyName(targetName);
        addBuddy(targetName);
        setBuddies(getBuddies());

        // Reset animation state
        setRemovingRequestId(null);
        setTimeout(() => setAddingBuddyName(null), 300);

        // Show toast
        setAcceptedBuddyName(targetName);
        setShowAcceptedToast(true);
        setTimeout(() => setShowAcceptedToast(false), 4000);
      }, 300);
    };

    // Listen for new incoming requests
    const handleNewIncoming = () => {
      setIncomingRequests(getIncomingRequests());
    };

    window.addEventListener('buddy-request-accepted', handleAccepted as EventListener);
    window.addEventListener('new-incoming-request', handleNewIncoming);

    return () => {
      window.removeEventListener('buddy-request-accepted', handleAccepted as EventListener);
      window.removeEventListener('new-incoming-request', handleNewIncoming);
    };
  }, [success, failed]);

  // Auto-scroll to focused request when coming from notification
  useEffect(() => {
    if (focusedRequestId && requestRefs.current[focusedRequestId]) {
      setTimeout(() => {
        requestRefs.current[focusedRequestId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 300);

      // Clear the param after scrolling
      setTimeout(() => {
        setSearchParams({});
      }, 1500);
    }
  }, [focusedRequestId, incomingRequests]);

  const handleNotificationTap = () => {
    setShowNotification(false);

    // Navigate to this page with requestId param (simulating deep link)
    navigate(`/buddy?requestId=${notificationRequestId}`, { replace: true });

    // Scroll to the request
    setTimeout(() => {
      if (requestRefs.current[notificationRequestId]) {
        requestRefs.current[notificationRequestId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }, 100);
  };

  // Auto-accept pending requests after 5 seconds for demo
  useEffect(() => {
    pendingRequests.forEach(req => {
      if (req.status === 'pending' && req.type === 'buddy') {
        simulateAutoAccept(req.id, 8000); // Accept after 8 seconds
      }
    });
  }, [pendingRequests]);

  const handleAcceptIncoming = (request: IncomingRequest) => {
    // Check buddy limit
    const currentBuddies = getBuddies();
    if (currentBuddies.length >= MAX_BUDDIES) {
      // Show limit modal
      setPendingAcceptRequest(request);
      setShowLimitModal(true);
      return;
    }

    // Start processing animation
    setProcessingRequestId(request.id);

    setTimeout(() => {
      // Accept the request
      acceptIncomingRequest(request.id);
      setIncomingRequests(getIncomingRequests());

      // Add to buddies with animation
      setAddingBuddyName(request.fromUsername);
      addBuddy(request.fromUsername);
      setBuddies(getBuddies());

      // Reset states
      setProcessingRequestId(null);
      setTimeout(() => setAddingBuddyName(null), 300);

      // Show success toast
      setAcceptedBuddyName(request.fromUsername);
      setShowAcceptedToast(true);
      setTimeout(() => setShowAcceptedToast(false), 4000);
    }, 300);
  };

  const handleDeclineIncoming = (request: IncomingRequest) => {
    // Start processing animation
    setProcessingRequestId(request.id);

    setTimeout(() => {
      // Decline the request
      declineIncomingRequest(request.id);
      setIncomingRequests(getIncomingRequests());

      // Reset state
      setProcessingRequestId(null);

      // Show declined toast
      setShowDeclinedToast(true);
      setTimeout(() => setShowDeclinedToast(false), 3000);
    }, 300);
  };

  const handleManageBuddies = () => {
    setShowLimitModal(false);
    setIsManagingBuddies(true);
    // Scroll to buddy section
    setTimeout(() => {
      document.getElementById('buddy-chain-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 100);
  };

  const handleCancelLimitModal = () => {
    setShowLimitModal(false);
    setPendingAcceptRequest(null);
  };

  const handleRemoveBuddy = (buddyName: string, index: number) => {
    if (confirm(`Remove ${buddyName} from your buddies?`)) {
      // Animate removal
      setRemovingBuddyIndex(index);

      setTimeout(() => {
        // Remove the buddy
        removeBuddy(buddyName);
        setBuddies(getBuddies());
        setRemovingBuddyIndex(null);

        // If we were in manage mode due to limit, auto-accept the pending request
        if (isManagingBuddies && pendingAcceptRequest) {
          setIsManagingBuddies(false);

          // Small delay then accept
          setTimeout(() => {
            handleAcceptIncoming(pendingAcceptRequest);
            setPendingAcceptRequest(null);

            // Scroll back to incoming requests
            setTimeout(() => {
              document.getElementById('incoming-requests-section')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }, 100);
          }, 500);
        }
      }, 300);
    }
  };

  const handleCancelRequest = (id: string) => {
    if (confirm("Cancel this request?")) {
      // Animate removal
      setRemovingRequestId(id);

      // Wait for animation, then remove
      setTimeout(() => {
        cancelPendingRequest(id);
        setPendingRequests(getPendingRequests());
        setRemovingRequestId(null);
      }, 300);
    }
  };

  const currentPoints = userProfile.points;
  const currentStreak = userProfile.streak;
  const currentRank = getRankFromPoints(currentPoints);
  const { rank: nextRank, pointsNeeded } = getNextRank(currentPoints);
  const progress = getRankProgress(currentPoints);

  // Format current date
  const formatDate = () => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    return today.toLocaleDateString('en-US', options);
  };

  return (
    <div className="bg-[#f2f1ec] relative size-full flex flex-col">
      {/* Notification Banner */}
      <NotificationBanner
        show={showNotification}
        username={notificationUsername}
        onTap={handleNotificationTap}
      />

      {/* Buddy Limit Modal */}
      <BuddyLimitModal
        show={showLimitModal}
        currentCount={buddies.length}
        maxCount={MAX_BUDDIES}
        onManageBuddies={handleManageBuddies}
        onCancel={handleCancelLimitModal}
      />

      {/* Header - Fixed */}
      <div className="flex-none h-[80px] flex items-center justify-center border-b border-black/5">
        <div className="flex flex-col font-['ABeeZee:Regular',sans-serif] items-center">
          <p className="text-[20px] text-[#180f2a]">
            <span className="font-['Miniver:Regular',sans-serif]">N</span>
            <span className="font-['Michroma:Regular',sans-serif]">ooze</span>
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-[100px]">
        <div className="max-w-[400px] mx-auto py-6 space-y-6">

          {/* Date Display */}
          <div className="text-center">
            <p className="font-['Manrope:SemiBold',sans-serif] text-[14px] text-[#180f2a]/60">
              {formatDate()}
            </p>
          </div>

          {/* Failed Alert */}
          {failed && (
            <div className="bg-[#ef4444] rounded-[24px] p-6 shadow-xl border-2 border-[#991b1b] animate-shake">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-['Manrope:ExtraBold',sans-serif] font-extrabold text-[24px] text-white mb-1">
                    Streak Lost!
                  </h2>
                  <p className="font-['Manrope:Regular',sans-serif] text-[14px] text-white/90">
                    {reason === 'timeout' ? 'You took too long to wake up' : 'You missed your alarm'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="bg-white/20 rounded-[12px] p-3 flex items-center gap-2">
                  <Coins className="w-5 h-5 text-white" strokeWidth={2.5} />
                  <p className="font-['Manrope:SemiBold',sans-serif] text-[14px] text-white">
                    -15 points deducted
                  </p>
                </div>
                <div className="bg-white/20 rounded-[12px] p-3 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-white" strokeWidth={2.5} />
                  <p className="font-['Manrope:SemiBold',sans-serif] text-[14px] text-white">
                    Streak reset to 0 days
                  </p>
                </div>
                <div className="bg-white/20 rounded-[12px] p-3 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-white" strokeWidth={2.5} />
                  <p className="font-['Manrope:SemiBold',sans-serif] text-[14px] text-white">
                    Your buddies have been notified
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Greeting */}
          {!failed && (
            <div className="text-center">
              <h1 className="font-['Manrope:Bold',sans-serif] font-bold text-[28px] text-[#180f2a] mb-1">
                Good Morning!
              </h1>
              <p className="font-['Manrope:Regular',sans-serif] text-[14px] text-[#180f2a]/60">
                You're ahead before the day begins
              </p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-[20px] p-5 shadow-sm border border-black/5">
              <div className={`flex items-center justify-center w-12 h-12 rounded-full mb-3 mx-auto ${
                failed ? 'bg-[#ef4444]/10' : 'bg-[#834dfb]/10'
              }`}>
                <Flame className={`w-6 h-6 ${failed ? 'text-[#ef4444]' : 'text-[#834dfb]'}`} strokeWidth={2} />
              </div>
              <p className="text-center font-['Manrope:Regular',sans-serif] text-[12px] text-[#180f2a]/60 mb-1">
                Streak
              </p>
              <p className={`text-center font-['Manrope:Bold',sans-serif] font-bold text-[24px] ${
                failed ? 'text-[#ef4444]' : 'text-[#180f2a]'
              }`}>
                {currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}
              </p>
            </div>

            <div className="bg-white rounded-[20px] p-5 shadow-sm border border-black/5">
              <div className="flex items-center justify-center w-12 h-12 rounded-full mb-3 mx-auto" style={{ backgroundColor: `${currentRank.color}20` }}>
                <span className="text-[24px]">{currentRank.icon}</span>
              </div>
              <p className="text-center font-['Manrope:Regular',sans-serif] text-[12px] text-[#180f2a]/60 mb-1">
                Current Rank
              </p>
              <p className="text-center font-['Manrope:Bold',sans-serif] font-bold text-[14px] text-[#180f2a] mb-1">
                {currentRank.name}
              </p>
              {nextRank && (
                <p className="text-center font-['Manrope:Regular',sans-serif] text-[11px] text-[#180f2a]/50">
                  Next: {nextRank.name}
                </p>
              )}
            </div>
          </div>

          {/* Points Card with Rank Progress */}
          <div className="bg-gradient-to-br from-[#834dfb] to-[#6366f1] rounded-[20px] p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-white/80 mb-1">
                  Total Points
                </p>
                <p className="font-['Manrope:ExtraBold',sans-serif] font-extrabold text-[32px] text-white leading-none">
                  {currentPoints.toLocaleString()}
                </p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Coins className="w-7 h-7 text-white" strokeWidth={2} />
              </div>
            </div>

            {/* Rank Progress */}
            {nextRank && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/80 text-[12px] font-['Manrope:SemiBold',sans-serif]">
                    Progress to {nextRank.name}
                  </p>
                  <p className="text-white text-[12px] font-['Manrope:Bold',sans-serif]">
                    {pointsNeeded} points
                  </p>
                </div>
                <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#f0e100] rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className={`backdrop-blur-sm rounded-[12px] p-3 ${
              failed ? 'bg-[#ef4444]/30 border border-[#ef4444]/50' : 'bg-white/10'
            }`}>
              <p className="text-white/90 text-[12px] font-['Manrope:Regular',sans-serif]">
                {failed
                  ? '-15 points for missing alarm'
                  : earnedBonus > 0
                    ? `+10 points for waking up + ${earnedBonus} streak bonus!`
                    : '+10 points for waking up today'
                }
              </p>
            </div>
          </div>

          {/* Incoming Requests (Requests from Others) */}
          {incomingRequests.length > 0 && (
            <div id="incoming-requests-section" className="bg-[#834dfb]/10 border-2 border-[#834dfb]/30 rounded-[20px] p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#834dfb]/20 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-[#834dfb]" strokeWidth={2.5} />
                  </div>
                  <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
                    Buddy Requests
                  </h3>
                </div>
                {incomingRequests.length > 0 && (
                  <div className="w-6 h-6 rounded-full bg-[#834dfb] flex items-center justify-center">
                    <span className="text-[11px] font-['Manrope:Bold',sans-serif] text-white">
                      {incomingRequests.length}
                    </span>
                  </div>
                )}
              </div>

              {/* Limit Warning */}
              {buddies.length >= MAX_BUDDIES && (
                <div className="mb-3 bg-[#f0e100]/20 border border-[#f0e100]/40 rounded-[12px] p-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#f0e100] flex-shrink-0" strokeWidth={2} />
                  <p className="font-['Manrope:Regular',sans-serif] text-[12px] text-[#180f2a]/80">
                    You're at max buddies ({buddies.length}/{MAX_BUDDIES}). Remove one to accept new requests.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {incomingRequests.map((request) => {
                    const isFocused = focusedRequestId === request.id;
                    return (
                    <motion.div
                      key={request.id}
                      ref={(el) => { requestRefs.current[request.id] = el; }}
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: isFocused ? 1.02 : 1,
                      }}
                      exit={{
                        opacity: 0,
                        x: processingRequestId === request.id ? 100 : -100,
                        scale: 0.9
                      }}
                      transition={{ duration: 0.3 }}
                      className={`bg-white rounded-[16px] p-4 shadow-sm border ${
                        isFocused
                          ? 'border-[#834dfb] shadow-[0_0_0_4px_rgba(131,77,251,0.15)] shadow-xl animate-pulse-glow'
                          : 'border-[#834dfb]/10'
                      }`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#834dfb] to-[#6366f1] flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-[18px] font-['Manrope:Bold',sans-serif]">
                            {request.fromUsername.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[15px] text-[#180f2a] mb-0.5">
                            {request.fromUsername}
                          </p>
                          <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60 mb-1">
                            {request.message}
                          </p>
                          <p className="font-['Manrope:Regular',sans-serif] text-[11px] text-[#834dfb]">
                            {getTimeAgo(request.timestamp)}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAcceptIncoming(request)}
                          disabled={processingRequestId === request.id}
                          className="flex-1 bg-[#10b981] hover:bg-[#059669] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px] py-2.5 px-4 rounded-[12px] transition-all flex items-center justify-center gap-2"
                        >
                          <Check className="w-4 h-4" strokeWidth={2.5} />
                          Accept
                        </button>
                        <button
                          onClick={() => handleDeclineIncoming(request)}
                          disabled={processingRequestId === request.id}
                          className="flex-1 bg-[#ef4444]/10 hover:bg-[#ef4444]/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-[#ef4444] font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px] py-2.5 px-4 rounded-[12px] transition-all flex items-center justify-center gap-2"
                        >
                          <XIcon className="w-4 h-4" strokeWidth={2.5} />
                          Decline
                        </button>
                      </div>
                    </motion.div>
                  );
                  })}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Pending Requests (Outgoing - Sent by Me) */}
          {pendingRequests.length > 0 && (
            <div className="bg-[#f0e100]/10 border-2 border-[#f0e100]/30 rounded-[20px] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#f0e100]/20 flex items-center justify-center">
                  <Loader className="w-4 h-4 text-[#f0e100] animate-spin" strokeWidth={2.5} />
                </div>
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
                  Sent Requests
                </h3>
              </div>

              <div className="space-y-2">
                {pendingRequests.map((request) => (
                  <div
                    key={request.id}
                    className={`bg-white rounded-[12px] p-3 flex items-center justify-between ${
                      removingRequestId === request.id ? 'animate-slide-out-right' : 'animate-scale-in'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#f0e100]/10 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-[#f0e100]" strokeWidth={2} />
                      </div>
                      <div>
                        <p className="font-['Manrope:Medium',sans-serif] font-medium text-[14px] text-[#180f2a]">
                          {request.targetName}
                        </p>
                        <p className="font-['Manrope:Regular',sans-serif] text-[11px] text-[#f0e100]">
                          Waiting for approval...
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCancelRequest(request.id)}
                      className="w-8 h-8 rounded-full bg-[#ef4444]/10 flex items-center justify-center hover:bg-[#ef4444]/20 transition-colors"
                    >
                      <XIcon className="w-4 h-4 text-[#ef4444]" strokeWidth={2.5} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Buddy Chain */}
          <div id="buddy-chain-section" className="bg-white rounded-[20px] p-5 shadow-sm border border-black/5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#834dfb]/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-[#834dfb]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a]">
                  Buddy Chain
                </h3>
              </div>

              {/* Manage/Cancel Button */}
              {!isManagingBuddies ? (
                <button
                  onClick={() => setIsManagingBuddies(true)}
                  className="bg-[#834dfb]/10 hover:bg-[#834dfb]/20 active:scale-95 px-3 py-1.5 rounded-[10px] transition-all"
                >
                  <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[12px] text-[#834dfb]">
                    Manage
                  </p>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsManagingBuddies(false);
                    setPendingAcceptRequest(null);
                  }}
                  className="bg-[#ef4444]/10 hover:bg-[#ef4444]/20 active:scale-95 px-3 py-1.5 rounded-[10px] transition-all"
                >
                  <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[12px] text-[#ef4444]">
                    Done
                  </p>
                </button>
              )}
            </div>

            {/* Mode Hints */}
            {isManagingBuddies ? (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-3 bg-[#f0e100]/20 border border-[#f0e100]/40 rounded-[12px] p-3 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-[#f0e100] flex-shrink-0" strokeWidth={2} />
                <p className="font-['Manrope:Regular',sans-serif] text-[12px] text-[#180f2a]/80">
                  Tap Remove to delete a buddy from your list
                </p>
              </motion.div>
            ) : buddies.length > 0 && (
              <div className="mb-3 bg-[#834dfb]/10 border border-[#834dfb]/20 rounded-[12px] p-3 flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-[#834dfb] flex-shrink-0" strokeWidth={2} />
                <p className="font-['Manrope:Regular',sans-serif] text-[12px] text-[#834dfb]">
                  Tap any buddy to view their profile
                </p>
              </div>
            )}

            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {buddies.map((buddy, index) => {
                  const isNew = isNewBuddy(buddy);
                  const isJustAdded = addingBuddyName === buddy.name;
                  const isRemoving = removingBuddyIndex === index;
                  return (
                    <motion.div
                      key={`${buddy.name}-${index}`}
                      initial={{ opacity: 1, scale: 1 }}
                      animate={{
                        opacity: isRemoving ? 0 : 1,
                        x: isRemoving ? -100 : 0,
                        scale: isRemoving ? 0.9 : 1,
                      }}
                      exit={{ opacity: 0, x: -100, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                      className={`flex items-center justify-between p-3 rounded-[12px] ${
                        isJustAdded ? 'animate-fade-in-down' : ''
                      } ${isManagingBuddies ? 'bg-[#fef3f2] border-2 border-[#ef4444]/20' : 'bg-[#f5f3ff] hover:bg-[#ede9fe] cursor-pointer active:scale-[0.98]'} transition-all`}
                      onClick={() => {
                        if (!isManagingBuddies) {
                          navigate(`/buddy/${buddy.name}`);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center relative ${
                          isNew ? "bg-[#834dfb]/10" : buddy.awake ? "bg-[#f0e100]/10" : "bg-[#ef4444]/10"
                        }`}>
                          {isNew ? (
                            <Calendar className="w-5 h-5 text-[#834dfb]" strokeWidth={2} />
                          ) : buddy.awake ? (
                            <>
                              <Flame className="w-5 h-5 text-[#f0e100] fill-[#f0e100]" strokeWidth={2} />
                              {buddy.streak > 0 && (
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#834dfb] rounded-full flex items-center justify-center">
                                  <span className="text-[9px] font-['Manrope:Bold',sans-serif] text-white">
                                    {buddy.streak}
                                  </span>
                                </div>
                              )}
                            </>
                          ) : (
                            <XCircle className="w-5 h-5 text-[#ef4444]" strokeWidth={2} />
                          )}
                        </div>
                        <div>
                          <p className="font-['Manrope:Medium',sans-serif] font-medium text-[14px] text-[#180f2a]">
                            {buddy.name}
                          </p>
                          <p className="font-['Manrope:Regular',sans-serif] text-[11px] text-[#180f2a]/50">
                            {isNew
                              ? "Starting tomorrow"
                              : buddy.awake
                                ? `${buddy.streak} day streak`
                                : "Not awake"
                            }
                          </p>
                        </div>
                      </div>

                      {/* Remove Button (only shown in manage mode) */}
                      {isManagingBuddies && (
                        <motion.button
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent navigation when clicking remove
                            handleRemoveBuddy(buddy.name, index);
                          }}
                          className="px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] active:scale-95 text-white font-['Manrope:SemiBold',sans-serif] font-semibold text-[13px] rounded-[10px] transition-all"
                        >
                          Remove
                        </motion.button>
                      )}

                      {/* Chevron indicator when not in manage mode */}
                      {!isManagingBuddies && (
                        <ChevronRight className="w-5 h-5 text-[#180f2a]/30" strokeWidth={2} />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="mt-4 pt-4 border-t border-black/5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-['Manrope:Regular',sans-serif] text-[#180f2a]/60">
                  Chain Status
                </p>
                <p className="text-[13px] font-['Manrope:SemiBold',sans-serif] text-[#10b981]">
                  {buddies.filter(b => b.awake).length}/{buddies.length} Awake
                </p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-['Manrope:Regular',sans-serif] text-[#180f2a]/60">
                  Total Buddies
                </p>
                <p className={`text-[13px] font-['Manrope:SemiBold',sans-serif] ${
                  buddies.length >= MAX_BUDDIES ? 'text-[#f0e100]' : 'text-[#834dfb]'
                }`}>
                  {buddies.length}/{MAX_BUDDIES}
                  {buddies.length >= MAX_BUDDIES && ' (Max)'}
                </p>
              </div>
            </div>
          </div>

          {/* Achievement */}
          {!failed && earnedBonus > 0 && (
            <div className="bg-[#f0e100]/10 border border-[#f0e100]/30 rounded-[20px] p-5">
              <div className="text-center">
                <Star className="w-10 h-10 text-[#f0e100] fill-[#f0e100] mx-auto mb-3" strokeWidth={2} />
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a] mb-1">
                  {earnedBonus === 15 ? '7-Day Streak Bonus!' : '3-Day Streak Bonus!'}
                </h3>
                <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60">
                  +{earnedBonus} bonus points for your {currentStreak}-day streak!
                </p>
              </div>
            </div>
          )}

          {!failed && !earnedBonus && currentStreak > 0 && (
            <div className="bg-[#f0e100]/10 border border-[#f0e100]/30 rounded-[20px] p-5">
              <div className="text-center">
                <Star className="w-10 h-10 text-[#f0e100] fill-[#f0e100] mx-auto mb-3" strokeWidth={2} />
                <h3 className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[16px] text-[#180f2a] mb-1">
                  Streak Extended!
                </h3>
                <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-[#180f2a]/60">
                  {currentStreak < 3
                    ? `${3 - currentStreak} more day${3 - currentStreak > 1 ? 's' : ''} to unlock +5 bonus!`
                    : currentStreak < 7
                      ? `${7 - currentStreak} more day${7 - currentStreak > 1 ? 's' : ''} to unlock +15 bonus!`
                      : `You've maintained your ${currentStreak}-day streak!`
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Accepted Toast Notification */}
      <AnimatePresence>
        {showAcceptedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 px-6"
          >
            <div className="bg-[#10b981] text-white px-6 py-4 rounded-[20px] shadow-2xl border-2 border-[#059669] max-w-[350px]">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-6 h-6" strokeWidth={2.5} />
                <p className="font-['Manrope:Bold',sans-serif] font-bold text-[16px]">
                  ได้เพื่อนใหม่แล้ว!
                </p>
              </div>
              <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-white/90 ml-9">
                พรุ่งนี้มาตื่นพร้อมกับ {acceptedBuddyName} นะ
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Declined Toast Notification */}
      <AnimatePresence>
        {showDeclinedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 px-6"
          >
            <div className="bg-[#180f2a] text-white px-6 py-3 rounded-[20px] shadow-2xl max-w-[300px]">
              <div className="flex items-center gap-3">
                <XIcon className="w-5 h-5" strokeWidth={2.5} />
                <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[14px]">
                  Request declined
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation - Fixed */}
      <div className="flex-none h-[90px] bg-white border-t border-black/5 px-6">
        <div className="max-w-[400px] mx-auto h-full flex items-center justify-around">
          <button onClick={() => navigate('/home')} className="flex flex-col items-center gap-1 min-w-[60px]">
            <div className="w-12 h-12 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-[#180f2a]/30" strokeWidth={2} />
            </div>
          </button>
          <button onClick={() => navigate('/alarm')} className="flex flex-col items-center gap-1 min-w-[60px]">
            <div className="w-12 h-12 rounded-full flex items-center justify-center">
              <Bell className="w-6 h-6 text-[#180f2a]/30" strokeWidth={2} />
            </div>
          </button>
          <button className="flex flex-col items-center gap-1 min-w-[60px]">
            <div className="w-12 h-12 rounded-full bg-[#834dfb] flex items-center justify-center">
              <Flame className="w-6 h-6 text-white" strokeWidth={2} />
            </div>
          </button>
          <button onClick={() => navigate('/history')} className="flex flex-col items-center gap-1 min-w-[60px]">
            <div className="w-12 h-12 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-[#180f2a]/30" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
          </button>
          <button onClick={() => navigate('/account')} className="flex flex-col items-center gap-1 min-w-[60px]">
            <div className="w-12 h-12 rounded-full flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#180f2a]/30" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
