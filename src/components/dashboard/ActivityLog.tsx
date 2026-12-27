import { Link } from 'react-router-dom';
import { useGame } from '@/context/GameContext';
import { BookOpen, Dumbbell, Clock, Heart, Activity, Award, RotateCcw } from 'lucide-react';
import { isToday } from '@/utils/activityUtils';
import { showSuccessPopup, showErrorPopup } from '@/utils/popupUtils';

const ActivityLog = () => {
  const { activities, undoActivity } = useGame();
  
  // Filter activities to show only today's
  const todayActivities = activities.filter(activity => isToday(activity.timestamp));
  
  // Format the date to be more readable
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const getActivityIcon = (type: string, isHighQuality?: boolean) => {
    switch(type) {
      case 'intellectual':
        return (
          <div className="relative">
            <BookOpen className="w-5 h-5 text-cyber-blue" />
            {isHighQuality && (
              <div className="absolute -top-1 -right-1">
                <Award className="w-3 h-3 text-yellow-400" />
              </div>
            )}
          </div>
        );
      case 'physical':
        return (
          <div className="relative">
            <Dumbbell className="w-5 h-5 text-cyber-purple" />
            {isHighQuality && (
              <div className="absolute -top-1 -right-1">
                <Award className="w-3 h-3 text-yellow-400" />
              </div>
            )}
          </div>
        );
      case 'distractions':
        return <Clock className="w-5 h-5 text-cyber-red" />;
      case 'recovery':
        return <Heart className="w-5 h-5 text-green-400" />;
      default:
        return null;
    }
  };
  
  // Handle undo of an activity
  const handleUndoActivity = (activityId: string) => {
    try {
      undoActivity(activityId);
      
      // Show success popup
      showSuccessPopup('Activity Undone', {
        description: 'Progress has been updated.'
      });
    } catch (error) {
      console.error('Error undoing activity:', error);
      showErrorPopup('Undo Failed', {
        description: 'Could not undo this activity. Please try again.'
      });
    }
  };
  
  return (
    <section className="status-card">
      <h2><Activity />Today's activity</h2>
      {!todayActivities.length && (
        <div className="empty-log">
          <Clock size={26} />
          <p>No sessions yet today</p>
          <Link to="/timer">Log your first session</Link>
        </div>
      )}
      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-none">
        {todayActivities.map(activity => (
          <div 
            key={activity.id} 
            className="flex items-center space-x-3 p-3 rounded-md bg-black/30 border border-gray-800 relative group"
          >
            <div className={`cyber-panel p-2 rounded-full ${
              activity.type === 'intellectual' ? 'border-cyber-blue/50' :
              activity.type === 'physical' ? 'border-cyber-purple/50' :
              activity.type === 'distractions' ? 'border-cyber-red/50' :
              'border-green-400/50'
            }`}>
              {getActivityIcon(activity.type, activity.isHighQuality)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap gap-1 justify-between items-start">
                <div>
                  <div className="text-sm font-medium capitalize text-gray-200">
                    {activity.type === 'intellectual' ? 'Intellectual' :
                     activity.type === 'physical' ? 'Physical Activity' :
                     activity.type === 'distractions' ? 'Distractions everywhere' :
                     'Recovery'} {activity.isHighQuality && '(high quality)'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {formatDate(activity.timestamp)}
                  </div>
                </div>
                
                <div className="text-sm font-medium">
                  {activity.minutes === 0 
                    ? 'Less than 1 min' 
                    : activity.minutes === 1 
                      ? '1 min' 
                      : `${activity.minutes} mins`}
                </div>
              </div>
              
              {Boolean(activity.xpGained) && (
                <div className="mt-1 text-xs font-medium text-cyber-blue">
                  +{activity.xpGained} XP
                </div>
              )}
              
              {Boolean(activity.hpLost) && (
                <div className="mt-1 text-xs font-medium text-cyber-red">
                  -{activity.hpLost} HP
                </div>
              )}
              
              {Boolean(activity.hpGained) && (
                <div className="mt-1 text-xs font-medium text-green-400">
                  +{activity.hpGained} HP
                </div>
              )}
            </div>
            
            {/* Undo button */}
            <button
              onClick={() => handleUndoActivity(activity.id)}
              className="p-2 text-slate-400 hover:text-cyan-300"
              title="Undo this activity"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ActivityLog;
