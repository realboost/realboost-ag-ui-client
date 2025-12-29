import React, { useState, useMemo } from 'react';
import { MotifCard, MotifButton, MotifBadge } from '@ey-xd/motif-wc-react';
import { IconoirCheckCircle, IconoirUserCircle } from '@ey-xd/motif-icon';

/**
 * Poll Option Component
 */
const PollOption = ({ option, index, isSelected, percentage, hasVoted, onVote }) => {
  return (
    <button
      onClick={() => onVote(index)}
      disabled={hasVoted}
      style={{
        position: 'relative',
        width: '100%',
        padding: '1rem',
        borderRadius: '8px',
        textAlign: 'left',
        transition: 'all 0.2s',
        backgroundColor: isSelected 
          ? 'var(--motif-color-primary-light, #e3f2fd)' 
          : 'var(--motif-color-surface, #fff)',
        border: `2px solid ${isSelected ? 'var(--motif-color-primary, #2e2e38)' : 'var(--motif-color-border, #e0e0e0)'}`,
        cursor: hasVoted ? 'default' : 'pointer',
      }}
    >
      {/* Progress bar background */}
      {hasVoted && (
        <div 
          style={{ 
            position: 'absolute',
            inset: 0,
            borderRadius: '8px',
            width: `${percentage}%`, 
            background: option.color,
            opacity: 0.2,
            transition: 'width 0.7s ease-out'
          }}
        />
      )}
      
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Radio indicator */}
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            border: `2px solid ${isSelected ? 'var(--motif-color-primary, #2e2e38)' : 'var(--motif-color-border, #ccc)'}`,
            backgroundColor: isSelected ? 'var(--motif-color-primary, #2e2e38)' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}>
            {isSelected && (
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#fff' }} />
            )}
          </div>
          
          <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
            {option.label}
          </span>
        </div>
        
        {hasVoted && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: option.color }}>
              {percentage}%
            </span>
            {isSelected && (
              <span dangerouslySetInnerHTML={{ __html: IconoirCheckCircle({ size: "16" }) }} style={{ color: 'var(--motif-color-success, #4caf50)', display: 'inline-flex' }} />
            )}
          </div>
        )}
      </div>
    </button>
  );
};

/**
 * Poll Widget Component
 * Interactive voting widget with real-time results
 */
const PollWidget = ({ data }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [votes, setVotes] = useState(data.options.map(o => o.votes));
  const [hasVoted, setHasVoted] = useState(false);

  // Calculate total votes and percentages
  const totalVotes = useMemo(() => votes.reduce((a, b) => a + b, 0), [votes]);
  
  const percentages = useMemo(() => 
    votes.map(v => ((v / totalVotes) * 100).toFixed(1)),
    [votes, totalVotes]
  );

  // Handle vote submission
  const handleVote = (index) => {
    if (hasVoted) return;
    
    setSelectedIndex(index);
    setVotes(prev => {
      const newVotes = [...prev];
      newVotes[index]++;
      return newVotes;
    });
    setHasVoted(true);
  };

  if (!data) return null;

  return (
    <MotifCard>
      <div slot="header">
        <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>
          {data.question}
        </h3>
        {data.description && (
          <p style={{ fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)', margin: '0.5rem 0 0 0' }}>
            {data.description}
          </p>
        )}
      </div>
      <div slot="body">
        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {data.options.map((option, index) => (
            <PollOption
              key={option.id}
              option={option}
              index={index}
              isSelected={selectedIndex === index}
              percentage={percentages[index]}
              hasVoted={hasVoted}
              onVote={handleVote}
            />
          ))}
        </div>

        {/* Footer */}
        <div style={{ 
          paddingTop: '1rem', 
          borderTop: '1px solid var(--motif-color-border, #e0e0e0)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)' }}>
            <span dangerouslySetInnerHTML={{ __html: IconoirUserCircle({ size: "16" }) }} style={{ display: 'inline-flex' }} />
            <span>{totalVotes.toLocaleString()} votes</span>
          </div>
          
          {hasVoted && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--motif-color-success, #4caf50)' }}>
              <span dangerouslySetInnerHTML={{ __html: IconoirCheckCircle({ size: "16" }) }} style={{ display: 'inline-flex' }} />
              <span>Your vote has been recorded</span>
            </div>
          )}
        </div>

        {/* Vote distribution bar */}
        {hasVoted && (
          <div style={{ marginTop: '1rem', height: '8px', backgroundColor: 'var(--motif-color-surface-subtle, #f5f5f5)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
            {data.options.map((option, index) => (
              <div
                key={option.id}
                style={{
                  height: '100%',
                  width: `${percentages[index]}%`,
                  background: option.color,
                  transition: 'width 0.7s ease-out'
                }}
              />
            ))}
          </div>
        )}
      </div>
    </MotifCard>
  );
};

export default PollWidget;
