export interface ExerciseType {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  exercises: string[]; // Array of exercise IDs
}

export const DEFAULT_EXERCISES: ExerciseType[] = [
  { id: '1', name: 'Running', color: '#3b82f6', icon: '🏃' },
  { id: '2', name: 'Yoga', color: '#8b5cf6', icon: '🧘' },
  { id: '3', name: 'CrossFit', color: '#ef4444', icon: '🏋️' },
  { id: '4', name: 'Gym', color: '#f59e0b', icon: '💪' },
  { id: '5', name: 'Swimming', color: '#06b6d4', icon: '🏊' },
  { id: '6', name: 'Cycling', color: '#10b981', icon: '🚴' },
];

export function getUserExercises(userId: string): ExerciseType[] {
  const key = `exercises_${userId}`;
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(DEFAULT_EXERCISES));
    return DEFAULT_EXERCISES;
  }
  return JSON.parse(stored);
}

export function saveUserExercises(userId: string, exercises: ExerciseType[]): void {
  const key = `exercises_${userId}`;
  localStorage.setItem(key, JSON.stringify(exercises));
}

export function getUserActivities(userId: string): DailyActivity[] {
  const key = `activities_${userId}`;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : [];
}

export function saveUserActivities(userId: string, activities: DailyActivity[]): void {
  const key = `activities_${userId}`;
  localStorage.setItem(key, JSON.stringify(activities));
}

export function getTodayActivity(userId: string): DailyActivity | undefined {
  const activities = getUserActivities(userId);
  const today = new Date().toISOString().split('T')[0];
  return activities.find(a => a.date === today);
}

export function toggleExerciseForDate(userId: string, date: string, exerciseId: string): void {
  const activities = getUserActivities(userId);
  const activityIndex = activities.findIndex(a => a.date === date);
  
  if (activityIndex >= 0) {
    const exercises = activities[activityIndex].exercises;
    const exerciseIndex = exercises.indexOf(exerciseId);
    
    if (exerciseIndex >= 0) {
      exercises.splice(exerciseIndex, 1);
    } else {
      exercises.push(exerciseId);
    }
    
    if (exercises.length === 0) {
      activities.splice(activityIndex, 1);
    }
  } else {
    activities.push({ date, exercises: [exerciseId] });
  }
  
  saveUserActivities(userId, activities);
}

export function calculateStreak(userId: string): number {
  const activities = getUserActivities(userId);
  if (activities.length === 0) return 0;
  
  const sortedDates = activities
    .map(a => a.date)
    .sort()
    .reverse();
  
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const todayStr = today.toISOString().split('T')[0];
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  // Start streak from today or yesterday
  if (sortedDates[0] !== todayStr && sortedDates[0] !== yesterdayStr) {
    return 0;
  }
  
  let streak = 0;
  let currentDate = sortedDates[0] === todayStr ? today : yesterday;
  
  for (const dateStr of sortedDates) {
    const expectedDate = currentDate.toISOString().split('T')[0];
    if (dateStr === expectedDate) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
}

export function getActivityIntensity(exercises: string[]): number {
  if (exercises.length === 0) return 0;
  if (exercises.length === 1) return 1;
  if (exercises.length === 2) return 2;
  if (exercises.length === 3) return 3;
  return 4;
}
