import React, { useMemo } from 'react';
import { DailyActivity, getActivityIntensity } from '../utils/exerciseData';

interface ActivityHeatmapProps {
  activities: DailyActivity[];
}

export function ActivityHeatmap({ activities }: ActivityHeatmapProps) {
  const heatmapData = useMemo(() => {
    const weeks: Array<Array<{ date: string; intensity: number }>> = [];
    const today = new Date();
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    // Start from the Sunday before one year ago
    const startDate = new Date(oneYearAgo);
    startDate.setDate(startDate.getDate() - startDate.getDay());
    
    let currentWeek: Array<{ date: string; intensity: number }> = [];
    const currentDate = new Date(startDate);
    
    // Create activity map for quick lookup
    const activityMap = new Map<string, DailyActivity>();
    activities.forEach(activity => {
      activityMap.set(activity.date, activity);
    });
    
    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const activity = activityMap.get(dateStr);
      const intensity = activity ? getActivityIntensity(activity.exercises) : 0;
      
      currentWeek.push({ date: dateStr, intensity });
      
      if (currentDate.getDay() === 6) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
    
    return weeks;
  }, [activities]);

  const getColor = (intensity: number): string => {
    switch (intensity) {
      case 0:
        return '#ebedf0';
      case 1:
        return '#9be9a8';
      case 2:
        return '#40c463';
      case 3:
        return '#30a14e';
      case 4:
        return '#216e39';
      default:
        return '#ebedf0';
    }
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="overflow-x-auto pb-4">
      <div className="inline-block min-w-full">
        <div className="flex gap-2">
          {/* Day labels */}
          <div className="flex flex-col gap-1 pr-2 pt-6">
            {days.map((day, i) => (
              <div
                key={day}
                className="h-3 text-[10px] text-gray-500 leading-3"
                style={{ opacity: i % 2 === 0 ? 0 : 1 }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          <div className="flex-1">
            {/* Month labels */}
            <div className="flex gap-1 mb-1 h-5">
              {heatmapData.map((week, weekIndex) => {
                const firstDay = week[0];
                if (!firstDay) return <div key={weekIndex} className="w-3" />;
                
                const date = new Date(firstDay.date);
                const isFirstWeekOfMonth = date.getDate() <= 7;
                
                if (isFirstWeekOfMonth) {
                  return (
                    <div key={weekIndex} className="text-[10px] text-gray-500 w-3 font-medium">
                      {months[date.getMonth()]}
                    </div>
                  );
                }
                return <div key={weekIndex} className="w-3" />;
              })}
            </div>

            {/* Grid */}
            <div className="flex gap-1">
              {heatmapData.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => (
                    <div
                      key={`${weekIndex}-${dayIndex}`}
                      className="w-3 h-3 rounded-sm transition-all hover:ring-2 hover:ring-gray-400 hover:ring-offset-1 cursor-pointer"
                      style={{ backgroundColor: getColor(day.intensity) }}
                      title={`${day.date}: ${day.intensity} ${day.intensity === 1 ? 'exercise' : 'exercises'}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 text-xs text-gray-600">
          <span className="font-medium">Less</span>
          {[0, 1, 2, 3, 4].map(level => (
            <div
              key={level}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: getColor(level) }}
            />
          ))}
          <span className="font-medium">More</span>
        </div>
      </div>
    </div>
  );
}