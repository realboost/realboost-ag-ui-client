import React from 'react';
import { Calendar, Clock, Users, Video, Coffee, Code } from 'lucide-react';

/**
 * Event type icon mapping
 */
const eventIcons = {
  meeting: Users,
  review: Code,
  external: Video,
  focus: Coffee,
  break: Coffee,
};

/**
 * Format duration to human readable string
 */
const formatDuration = (minutes) => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

/**
 * Single Event Card Component
 */
const EventCard = ({ event, isNext = false }) => {
  const Icon = eventIcons[event.type] || Calendar;

  return (
    <div 
      className={`
        flex gap-4 p-4 rounded-lg transition-all
        ${isNext 
          ? 'bg-indigo-500/15 border border-indigo-500/30' 
          : 'bg-slate-800/50 hover:bg-slate-800/70'
        }
      `}
      style={{ borderLeftWidth: 3, borderLeftColor: event.color }}
    >
      {/* Time */}
      <div className="text-center min-w-[50px]">
        <div className={`text-sm font-semibold ${isNext ? 'text-indigo-400' : 'text-slate-300'}`}>
          {event.time}
        </div>
        {isNext && (
          <div className="text-xs text-indigo-400/70 mt-0.5">Next</div>
        )}
      </div>

      {/* Event details */}
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Icon size={14} style={{ color: event.color }} />
          <span className="text-white text-sm font-medium">{event.title}</span>
        </div>
        
        <div className="flex items-center gap-3 mt-1.5 text-slate-500 text-xs">
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {formatDuration(event.duration)}
          </span>
          <span className="capitalize px-2 py-0.5 rounded bg-slate-700/50">
            {event.type}
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * Calendar Widget Component
 * Displays daily schedule with events
 */
const CalendarWidget = ({ data }) => {
  if (!data) return null;

  // Find the next upcoming event (simplified - in production would check actual time)
  const nextEventIndex = 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-slate-900/60 rounded-xl p-5 border border-indigo-500/10">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/15 flex items-center justify-center">
              <Calendar size={20} className="text-indigo-400" />
            </div>
            <div>
              <div className="text-white font-semibold">{data.date}</div>
              <div className="text-slate-500 text-sm">
                {data.events.length} events scheduled
              </div>
            </div>
          </div>
        </div>

        {/* Events list */}
        <div className="space-y-3">
          {data.events.map((event, index) => (
            <EventCard 
              key={event.id || index} 
              event={event} 
              isNext={index === nextEventIndex}
            />
          ))}
        </div>
      </div>

      {/* Summary stats */}
      {data.summary && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10 text-center">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Total Events
            </div>
            <div className="text-xl font-semibold text-white">
              {data.summary.totalEvents}
            </div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10 text-center">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Scheduled Time
            </div>
            <div className="text-xl font-semibold text-indigo-400">
              {formatDuration(data.summary.totalMinutes)}
            </div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10 text-center">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Meetings
            </div>
            <div className="text-xl font-semibold text-amber-400">
              {formatDuration(data.summary.meetingTime)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarWidget;
