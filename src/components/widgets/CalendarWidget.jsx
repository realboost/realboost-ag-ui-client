import React from 'react';
import { 
  Calendar, 
  Clock, 
  User, 
  Video,
  Coffee,
  Code
} from 'lucide-react';

/**
 * Event type icon mapping
 */
const eventIcons = {
  meeting: User,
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
      style={{ 
        display: 'flex',
        gap: '1rem',
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: isNext ? 'var(--motif-color-primary-light, #e3f2fd)' : 'var(--motif-color-surface, #fff)',
        border: `1px solid ${isNext ? 'var(--motif-color-primary, #2e2e38)' : 'var(--motif-color-border, #e0e0e0)'}`,
        borderLeft: `4px solid ${event.color}`,
        transition: 'all 0.2s'
      }}
    >
      {/* Time */}
      <div style={{ textAlign: 'center', minWidth: '50px' }}>
        <div style={{ 
          fontSize: '0.875rem', 
          fontWeight: 600,
          color: isNext ? 'var(--motif-color-primary, #2e2e38)' : 'var(--motif-color-text, #000)'
        }}>
          {event.time}
        </div>
        {isNext && (
          <div style={{ fontSize: '0.75rem', color: 'var(--motif-color-primary, #2e2e38)', marginTop: '0.25rem' }}>
            Next
          </div>
        )}
      </div>

      {/* Event details */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Icon width={16} height={16} style={{ color: event.color }} />
          <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{event.title}</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span dangerouslySetInnerHTML={{ __html: IconoirClock({ size: "12" }) }} style={{ display: 'inline-flex' }} />
            {formatDuration(event.duration)}
          </span>
          <MotifBadge variant="secondary" style={{ textTransform: 'capitalize' }}>
            {event.type}
          </MotifBadge>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Main Calendar Card */}
      <div className="widget-card">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '8px', 
              backgroundColor: 'var(--motif-color-primary-light, #e3f2fd)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span dangerouslySetInnerHTML={{ __html: IconoirCalendar({ size: "20" }) }} style={{ color: 'var(--motif-color-primary, #2e2e38)', display: 'inline-flex' }} />
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{data.date}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)' }}>
                {data.events.length} events scheduled
              </div>
            </div>
          </div>
        </div>
        <div>
          {/* Events list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.events.map((event, index) => (
              <EventCard 
                key={event.id || index} 
                event={event} 
                isNext={index === nextEventIndex}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Summary stats */}
      {data.summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
          <div className="widget-card">
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
                Total Events
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>
                {data.summary.totalEvents}
              </div>
            </div>
          </div>
          <div className="widget-card">
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
                Scheduled Time
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--motif-color-primary, #2e2e38)' }}>
                {formatDuration(data.summary.totalMinutes)}
              </div>
            </div>
          </div>
          <div className="widget-card">
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
                Meetings
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--motif-color-warning, #ff9800)' }}>
                {formatDuration(data.summary.meetingTime)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarWidget;
