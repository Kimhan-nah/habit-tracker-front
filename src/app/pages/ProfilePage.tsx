import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { getUserActivities, calculateStreak } from '../utils/exerciseData';
import { User, Mail, Calendar, Flame, Award, TrendingUp, LogOut, Trophy, Target } from 'lucide-react';

export function ProfilePage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalDays: 0,
  });

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = () => {
    if (!user) return;

    const activities = getUserActivities(user.id);
    const currentStreak = calculateStreak(user.id);
    
    // Calculate longest streak
    const sortedDates = activities.map(a => a.date).sort();
    let longestStreak = 0;
    let tempStreak = 0;
    let lastDate: Date | null = null;

    sortedDates.forEach(dateStr => {
      const currentDate = new Date(dateStr);
      
      if (lastDate) {
        const diffTime = currentDate.getTime() - lastDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        
        if (diffDays === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      } else {
        tempStreak = 1;
      }
      
      lastDate = currentDate;
    });
    longestStreak = Math.max(longestStreak, tempStreak);

    // Calculate account age
    const accountCreated = new Date(parseInt(user.id));
    const today = new Date();
    const diffTime = today.getTime() - accountCreated.getTime();
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    setStats({
      totalWorkouts: activities.length,
      currentStreak,
      longestStreak,
      totalDays: totalDays > 0 ? totalDays : 1,
    });
  };

  const handleLogout = () => {
    logout();
  };

  if (!user) return null;

  const joinDate = new Date(parseInt(user.id)).toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your account and view your achievements</p>
        </div>

        {/* Profile Card */}
        <Card className="border-t-4 border-t-blue-500">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-4xl font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                {stats.currentStreak > 0 && (
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center border-4 border-white shadow-md">
                    <Flame className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-2xl font-semibold text-gray-900">{user.name}</h2>
                <p className="text-gray-600 mt-1">{user.email}</p>
                
                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {joinDate}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <TrendingUp className="w-4 h-4" />
                    <span>{stats.totalDays} {stats.totalDays === 1 ? 'day' : 'days'} active</span>
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              <div className="sm:ml-auto">
                <Button variant="outline" onClick={handleLogout} className="gap-2">
                  <LogOut className="w-4 h-4" />
                  Log Out
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Grid */}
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
              <div className="text-3xl font-semibold text-gray-900">{stats.currentStreak}</div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.currentStreak === 1 ? 'day' : 'days'} in a row
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Longest Streak</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-purple-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-gray-900">{stats.longestStreak}</div>
              <p className="text-xs text-gray-500 mt-1">personal best</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Workouts</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <Award className="w-5 h-5 text-green-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-gray-900">{stats.totalWorkouts}</div>
              <p className="text-xs text-gray-500 mt-1">all time</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Consistency</CardTitle>
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-gray-900">
                {stats.totalDays > 0 ? Math.round((stats.totalWorkouts / stats.totalDays) * 100) : 0}%
              </div>
              <p className="text-xs text-gray-500 mt-1">workout rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Achievements
            </CardTitle>
            <CardDescription>Your fitness milestones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Achievement badges */}
              <div className={`p-4 rounded-lg border-2 ${stats.totalWorkouts >= 1 ? 'border-amber-200 bg-amber-50' : 'border-gray-200 bg-gray-50 opacity-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stats.totalWorkouts >= 1 ? 'bg-amber-100' : 'bg-gray-200'}`}>
                    <Award className={`w-6 h-6 ${stats.totalWorkouts >= 1 ? 'text-amber-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">First Workout</div>
                    <div className="text-xs text-gray-600">Complete your first session</div>
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-lg border-2 ${stats.currentStreak >= 3 ? 'border-orange-200 bg-orange-50' : 'border-gray-200 bg-gray-50 opacity-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stats.currentStreak >= 3 ? 'bg-orange-100' : 'bg-gray-200'}`}>
                    <Flame className={`w-6 h-6 ${stats.currentStreak >= 3 ? 'text-orange-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">3 Day Streak</div>
                    <div className="text-xs text-gray-600">Workout 3 days in a row</div>
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-lg border-2 ${stats.currentStreak >= 7 ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50 opacity-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stats.currentStreak >= 7 ? 'bg-blue-100' : 'bg-gray-200'}`}>
                    <Trophy className={`w-6 h-6 ${stats.currentStreak >= 7 ? 'text-blue-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Week Warrior</div>
                    <div className="text-xs text-gray-600">Maintain a 7 day streak</div>
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-lg border-2 ${stats.totalWorkouts >= 50 ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-gray-50 opacity-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stats.totalWorkouts >= 50 ? 'bg-purple-100' : 'bg-gray-200'}`}>
                    <Award className={`w-6 h-6 ${stats.totalWorkouts >= 50 ? 'text-purple-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Half Century</div>
                    <div className="text-xs text-gray-600">Complete 50 workouts</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Motivational Quote */}
        <Card className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-none shadow-md">
          <CardContent className="py-8 text-center">
            <p className="text-lg font-medium text-gray-900 mb-2">
              "The only bad workout is the one that didn't happen."
            </p>
            <p className="text-sm text-gray-600">Keep building your streak! 💪</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}