import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { getUserExercises, saveUserExercises, getUserActivities, ExerciseType } from '../utils/exerciseData';
import { Plus, Trash2, Dumbbell as DumbbellIcon, Star, TrendingUp } from 'lucide-react';

const EXERCISE_ICONS = ['🏃', '🧘', '🏋️', '💪', '🏊', '🚴', '⛹️', '🤸', '🥊', '⚽', '🎾', '🏀'];
const EXERCISE_COLORS = [
  '#3b82f6', '#8b5cf6', '#ef4444', '#f59e0b', '#06b6d4', '#10b981',
  '#ec4899', '#6366f1', '#14b8a6', '#f97316', '#a855f7', '#84cc16'
];

export function ExercisesPage() {
  const { user } = useAuth();
  const [exercises, setExercises] = useState<ExerciseType[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(EXERCISE_ICONS[0]);
  const [selectedColor, setSelectedColor] = useState(EXERCISE_COLORS[0]);

  useEffect(() => {
    if (user) {
      loadExercises();
    }
  }, [user]);

  const loadExercises = () => {
    if (!user) return;
    const userExercises = getUserExercises(user.id);
    setExercises(userExercises);
  };

  const handleAddExercise = () => {
    if (!user || !newExerciseName.trim()) return;

    const newExercise: ExerciseType = {
      id: Date.now().toString(),
      name: newExerciseName.trim(),
      color: selectedColor,
      icon: selectedIcon,
    };

    const updatedExercises = [...exercises, newExercise];
    saveUserExercises(user.id, updatedExercises);
    setExercises(updatedExercises);
    
    setNewExerciseName('');
    setSelectedIcon(EXERCISE_ICONS[0]);
    setSelectedColor(EXERCISE_COLORS[0]);
    setIsDialogOpen(false);
  };

  const handleDeleteExercise = (exerciseId: string) => {
    if (!user) return;
    
    const updatedExercises = exercises.filter(e => e.id !== exerciseId);
    saveUserExercises(user.id, updatedExercises);
    setExercises(updatedExercises);
  };

  // Calculate stats for each exercise
  const exercisesWithStats = exercises.map(exercise => {
    const activities = getUserActivities(user?.id || '');
    const count = activities.filter(activity => 
      activity.exercises.includes(exercise.id)
    ).length;
    
    // Calculate last 7 days
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentCount = activities.filter(activity => {
      const activityDate = new Date(activity.date);
      return activityDate >= weekAgo && activity.exercises.includes(exercise.id);
    }).length;
    
    return { ...exercise, count, recentCount };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Exercise Types</h1>
            <p className="text-sm text-gray-600 mt-1">
              Manage your workout categories and track your favorites
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Exercise
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Exercise Type</DialogTitle>
                <DialogDescription>
                  Create a custom exercise category to track
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="exercise-name">Exercise Name</Label>
                  <Input
                    id="exercise-name"
                    placeholder="e.g., Pilates, Boxing, Hiking"
                    value={newExerciseName}
                    onChange={(e) => setNewExerciseName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Choose Icon</Label>
                  <div className="grid grid-cols-6 gap-2">
                    {EXERCISE_ICONS.map(icon => (
                      <button
                        key={icon}
                        type="button"
                        className={`text-2xl p-3 rounded-lg border-2 transition-all hover:scale-110 ${
                          selectedIcon === icon
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedIcon(icon)}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Choose Color</Label>
                  <div className="grid grid-cols-6 gap-2">
                    {EXERCISE_COLORS.map(color => (
                      <button
                        key={color}
                        type="button"
                        className={`h-10 rounded-lg border-2 transition-all hover:scale-110 ${
                          selectedColor === color
                            ? 'border-gray-900 ring-2 ring-offset-2 ring-gray-900'
                            : 'border-gray-200'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setSelectedColor(color)}
                      />
                    ))}
                  </div>
                </div>

                <Button onClick={handleAddExercise} className="w-full" disabled={!newExerciseName.trim()}>
                  Add Exercise
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Exercise Grid */}
        {exercises.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {exercisesWithStats.map(exercise => (
              <Card key={exercise.id} className="relative overflow-hidden hover:shadow-md transition-shadow">
                {/* Colored accent bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: exercise.color }}
                />
                
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shrink-0 shadow-sm"
                        style={{ backgroundColor: `${exercise.color}15` }}
                      >
                        {exercise.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="truncate">{exercise.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <TrendingUp className="w-3 h-3" />
                          {exercise.count} total sessions
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-gray-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                      onClick={() => handleDeleteExercise(exercise.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Last 7 days</span>
                      <span className="font-semibold text-gray-900">{exercise.recentCount} sessions</span>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="absolute top-0 left-0 h-full rounded-full transition-all"
                        style={{
                          width: `${exercise.count > 0 ? Math.min((exercise.recentCount / 7) * 100, 100) : 0}%`,
                          backgroundColor: exercise.color
                        }}
                      />
                    </div>
                    
                    {/* Badge if most active */}
                    {exercise.count > 0 && exercise === exercisesWithStats[0] && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-md w-fit">
                        <Star className="w-3 h-3 fill-amber-600" />
                        <span className="font-medium">Most Active</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                <DumbbellIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No exercise types yet</h3>
              <p className="text-sm text-gray-500 mb-6 text-center max-w-sm">
                Create your first exercise type to start tracking your workouts
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Your First Exercise
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Tips Card */}
        {exercises.length > 0 && (
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-blue-900">
                <DumbbellIcon className="w-5 h-5" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-blue-900">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>Create specific exercise types to track different activities accurately</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>You can combine multiple exercise types in a single workout session</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>Choose unique icons and colors to quickly identify your exercises</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}