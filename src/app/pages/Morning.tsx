import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { Sun, Bell } from "lucide-react";

export default function Morning() {
  const navigate = useNavigate();
  const location = useLocation();
  const alarmTime = location.state?.alarmTime || '06:30';
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // แสดง notification หลัง 500ms
    const notifTimer = setTimeout(() => {
      setShowNotification(true);
    }, 500);

    // ไปหน้า Alarm หลัง 3 วินาที
    const navTimer = setTimeout(() => {
      navigate('/alarm');
    }, 3000);

    return () => {
      clearTimeout(notifTimer);
      clearTimeout(navTimer);
    };
  }, [navigate]);

  return (
    <div className="bg-gradient-to-b from-[#fef3c7] to-[#fde68a] relative size-full flex flex-col items-center justify-center">
      {/* Sun Animation */}
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-[#f59e0b]/30 rounded-full blur-3xl animate-pulse" />
        <Sun className="w-32 h-32 text-[#f59e0b] fill-[#f59e0b] relative z-10 animate-spin-slow" strokeWidth={1.5} />
      </div>

      {/* Time Display */}
      <div className="text-center mb-8">
        <p className="font-['Manrope:Regular',sans-serif] text-[16px] text-[#78350f]/70 mb-2">
          Good Morning
        </p>
        <p className="font-['Manrope:ExtraBold',sans-serif] font-extrabold text-[56px] text-[#78350f] leading-none">
          {alarmTime}
        </p>
        <p className="font-['Manrope:SemiBold',sans-serif] font-semibold text-[18px] text-[#78350f]/70">
          AM
        </p>
      </div>

      {/* Notification */}
      {showNotification && (
        <div className="absolute top-20 left-6 right-6 max-w-[400px] mx-auto animate-slide-down">
          <div className="bg-[#180f2a] rounded-[20px] p-5 shadow-2xl border-2 border-[#f0e100] flex items-center gap-4">
            <div className="w-12 h-12 bg-[#f0e100] rounded-full flex items-center justify-center flex-shrink-0 animate-bounce">
              <Bell className="w-6 h-6 text-[#180f2a]" strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <p className="font-['Manrope:Bold',sans-serif] font-bold text-[16px] text-white mb-1">
                Wake Up!
              </p>
              <p className="font-['Manrope:Regular',sans-serif] text-[13px] text-white/70">
                Time to prove you're awake
              </p>
            </div>
          </div>
        </div>
      )}

      {/* App Name */}
      <div className="absolute bottom-12 flex flex-col font-['ABeeZee:Regular',sans-serif] items-center">
        <p className="text-[24px] text-[#78350f]">
          <span className="font-['Miniver:Regular',sans-serif]">N</span>
          <span className="font-['Michroma:Regular',sans-serif]">ooze</span>
        </p>
      </div>
    </div>
  );
}
