import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import {
  getUserActivities,
  getUserExercises,
  getTodayActivity,
  toggleExerciseForDate,
  calculateStreak,
  ExerciseType,
  DailyActivity,
} from '../utils/exerciseData';
import { Flame, Calendar, TrendingUp, CheckCircle2, Clock, Award, Target } from 'lucide-react';

export function Dashboard() {
  const { user } = useAuth();
  const [exercises, setExercises] = useState<ExerciseType[]>([]);
  const [activities, setActivities] = useState<DailyActivity[]>([]);
  const [todayExercises, setTodayExercises] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = () => {
    if (!user) return;
    
    const userExercises = getUserExercises(user.id);
    const userActivities = getUserActivities(user.id);
    const todayActivity = getTodayActivity(user.id);
    const currentStreak = calculateStreak(user.id);
    
    setExercises(userExercises);
    setActivities(userActivities);
    setTodayExercises(todayActivity?.exercises || []);
    setStreak(currentStreak);
  };

  const handleToggleExercise = (exerciseId: string) => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    toggleExerciseForDate(user.id, today, exerciseId);
    loadData();
  };

  const totalWorkouts = activities.length;
  const thisWeekWorkouts = activities.filter(activity => {
    const activityDate = new Date(activity.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return activityDate >= weekAgo;
  }).length;

  const thisMonthWorkouts = activities.filter(activity => {
    const activityDate = new Date(activity.date);
    const today = new Date();
    return activityDate.getMonth() === today.getMonth() && 
           activityDate.getFullYear() === today.getFullYear();
  }).length;

  // Get recent activities for timeline (last 7 days)
  const recentActivities = activities
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 7);

  // Calculate exercise type stats
  const exerciseStats = exercises.map(exercise => {
    const count = activities.filter(activity => 
      activity.exercises.includes(exercise.id)
    ).length;
    return { ...exercise, count };
  }).sort((a, b) => b.count - a.count);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (dateStr === today.toISOString().split('T')[0]) return 'Today';
    if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg">
              <span className="text-xs text-gray-500">Week {Math.ceil(new Date().getDate() / 7)}</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Current Streak</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-orange-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold text-gray-900">{streak}</span>
                <span className="text-sm text-gray-500">{streak === 1 ? 'day' : 'days'}</span>
              </div>
              <div className="mt-2 text-xs text-gray-500">Keep it going! 🔥</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">This Week</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold text-gray-900">{thisWeekWorkouts}</span>
                <span className="text-sm text-gray-500">workouts</span>
              </div>
              <div className="mt-2 text-xs text-gray-500">Last 7 days</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">This Month</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <Target className="w-5 h-5 text-green-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold text-gray-900">{thisMonthWorkouts}</span>
                <span className="text-sm text-gray-500">workouts</span>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {new Date().toLocaleDateString('en-US', { month: 'long' })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Workouts</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                  <Award className="w-5 h-5 text-purple-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold text-gray-900">{totalWorkouts}</span>
                <span className="text-sm text-gray-500">all time</span>
              </div>
              <div className="mt-2 text-xs text-gray-500">Keep building!</div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Exercise */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  Today's Workout
                </CardTitle>
                <CardDescription className="mt-1">
                  Track what you accomplished today
                </CardDescription>
              </div>
              {todayExercises.length > 0 && (
                <div className="px-3 py-1.5 bg-green-50 text-green-700 text-sm font-medium rounded-full">
                  {todayExercises.length} completed
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {exercises.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="mb-3">No exercise types yet</p>
                <p className="text-sm">Add some exercise types in the Exercises page to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {exercises.map(exercise => {
                  const isCompleted = todayExercises.includes(exercise.id);
                  return (
                    <button
                      key={exercise.id}
                      onClick={() => handleToggleExercise(exercise.id)}
                      className={`relative group flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all hover:scale-105 ${
                        isCompleted
                          ? 'border-transparent shadow-md'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                      style={isCompleted ? {
                        backgroundColor: exercise.color,
                        color: 'white'
                      } : {}}
                    >
                      {isCompleted && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" style={{ color: exercise.color }} />
                        </div>
                      )}
                      <span className="text-2xl">{exercise.icon}</span>
                      <span className={`text-xs font-medium text-center ${isCompleted ? 'text-white' : 'text-gray-700'}`}>
                        {exercise.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity Heatmap - Takes 2 columns */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-gray-600" />
                  Activity Overview
                </CardTitle>
                <CardDescription>
                  Your workout activity over the past year
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityHeatmap activities={activities} />
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity Timeline */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-600" />
                  Recent Activity
                </CardTitle>
                <CardDescription>
                  Last 7 days
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentActivities.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-500">
                    No recent activity
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => {
                      const activityExercises = exercises.filter(ex => 
                        activity.exercises.includes(ex.id)
                      );
                      
                      return (
                        <div key={activity.date} className="relative">
                          {index !== recentActivities.length - 1 && (
                            <div className="absolute left-4 top-10 bottom-0 w-px bg-gray-200" />
                          )}
                          <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-medium shrink-0 relative z-10">
                              {activityExercises.length}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-900">
                                {formatDate(activity.date)}
                              </div>
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {activityExercises.map(exercise => (
                                  <div
                                    key={exercise.id}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium"
                                    style={{
                                      backgroundColor: `${exercise.color}20`,
                                      color: exercise.color
                                    }}
                                  >
                                    <span>{exercise.icon}</span>
                                    <span>{exercise.name}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Exercise Type Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-gray-600" />
              Exercise Breakdown
            </CardTitle>
            <CardDescription>
              Your most popular workout types
            </CardDescription>
          </CardHeader>
          <CardContent>
            {exerciseStats.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500">
                No exercise data yet
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {exerciseStats.map(exercise => (
                  <div
                    key={exercise.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-white hover:shadow-sm transition-shadow"
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: `${exercise.color}20` }}
                    >
                      {exercise.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {exercise.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {exercise.count} {exercise.count === 1 ? 'workout' : 'workouts'}
                      </div>
                    </div>
                    <div
                      className="text-xl font-semibold shrink-0"
                      style={{ color: exercise.color }}
                    >
                      {exercise.count}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}