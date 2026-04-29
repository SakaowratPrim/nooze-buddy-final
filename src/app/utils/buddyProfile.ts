export interface BuddyStats {
  username: string;
  rank: string;
  rankIcon: string;
  rankColor: string;
  points: number;
  currentStreak: number;
  longestStreak: number;
  successRate: number; // percentage 0-100
  totalDays: number;
  weekHistory: { date: string; awake: boolean }[]; // last 7 days
  usualWakeTime: string;
  mostActiveDay: string;
  lastNote?: string;
}

// Mock function to get buddy profile data
export function getBuddyProfile(username: string): BuddyStats {
  // Mock data based on username
  const profiles: { [key: string]: Partial<BuddyStats> } = {
    Alice: {
      rank: 'Phoenix',
      rankIcon: '🔥',
      rankColor: '#f59e0b',
      points: 850,
      currentStreak: 8,
      longestStreak: 15,
      successRate: 85,
      totalDays: 45,
      usualWakeTime: '6:30 AM',
      mostActiveDay: 'Weekdays',
      lastNote: 'Early bird gets the worm! 🌅',
    },
    Bob: {
      rank: 'Dragon',
      rankIcon: '🐉',
      rankColor: '#8b5cf6',
      points: 650,
      currentStreak: 5,
      longestStreak: 10,
      successRate: 78,
      totalDays: 32,
      usualWakeTime: '7:00 AM',
      mostActiveDay: 'Weekdays',
      lastNote: 'Consistency is key',
    },
    Charlie: {
      rank: 'Eagle',
      rankIcon: '🦅',
      rankColor: '#3b82f6',
      points: 320,
      currentStreak: 0,
      longestStreak: 7,
      successRate: 62,
      totalDays: 28,
      usualWakeTime: '7:30 AM',
      mostActiveDay: 'Weekends',
    },
    Diana: {
      rank: 'Phoenix',
      rankIcon: '🔥',
      rankColor: '#f59e0b',
      points: 1200,
      currentStreak: 12,
      longestStreak: 18,
      successRate: 92,
      totalDays: 60,
      usualWakeTime: '6:00 AM',
      mostActiveDay: 'Every day',
      lastNote: 'Rise and shine! ☀️',
    },
    Eve: {
      rank: 'Wolf',
      rankIcon: '🐺',
      rankColor: '#6366f1',
      points: 420,
      currentStreak: 3,
      longestStreak: 8,
      successRate: 70,
      totalDays: 25,
      usualWakeTime: '7:15 AM',
      mostActiveDay: 'Weekdays',
    },
  };

  const profile = profiles[username] || {
    // Default profile for buddies not in mock data
    rank: 'Rookie',
    rankIcon: '🌱',
    rankColor: '#10b981',
    points: 50,
    currentStreak: 0,
    longestStreak: 0,
    successRate: 0,
    totalDays: 0,
    usualWakeTime: '7:00 AM',
    mostActiveDay: 'Not yet tracked',
  };

  // Generate week history (last 7 days)
  const weekHistory: { date: string; awake: boolean }[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // Mock awake status based on success rate (default to false for new users)
    const successRate = profile.successRate || 0;
    const awake = successRate > 0 && Math.random() * 100 < successRate;

    weekHistory.push({
      date: date.toISOString(),
      awake,
    });
  }

  return {
    username,
    rank: profile.rank || 'Rookie',
    rankIcon: profile.rankIcon || '🌱',
    rankColor: profile.rankColor || '#10b981',
    points: profile.points || 100,
    currentStreak: profile.currentStreak || 0,
    longestStreak: profile.longestStreak || 0,
    successRate: profile.successRate || 50,
    totalDays: profile.totalDays || 10,
    weekHistory,
    usualWakeTime: profile.usualWakeTime || '7:00 AM',
    mostActiveDay: profile.mostActiveDay || 'Weekdays',
    lastNote: profile.lastNote,
  };
}

export function getDayOfWeek(dateString: string): string {
  const date = new Date(dateString);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[date.getDay()];
}
