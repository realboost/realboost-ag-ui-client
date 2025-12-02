import React, { useState, useMemo } from 'react';
import { CheckCircle2, Users } from 'lucide-react';

/**
 * Poll Option Component
 */
const PollOption = ({ option, index, isSelected, percentage, hasVoted, onVote }) => {
  return (
    <button
      onClick={() => onVote(index)}
      disabled={hasVoted}
      className={`
        relative w-full p-4 rounded-lg text-left transition-all duration-200
        ${isSelected 
          ? 'bg-indigo-500/20 border-2 border-indigo-500/50' 
          : 'bg-slate-800/60 border-2 border-transparent hover:border-indigo-500/20'
        }
        ${hasVoted ? 'cursor-default' : 'cursor-pointer'}
      `}
    >
      {/* Progress bar background */}
      {hasVoted && (
        <div 
          className="absolute inset-y-0 left-0 rounded-lg transition-all duration-700 ease-out"
          style={{ 
            width: `${percentage}%`, 
            background: option.color,
            opacity: 0.2 
          }}
        />
      )}
      
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Radio indicator */}
          <div className={`
            w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
            ${isSelected 
              ? 'border-indigo-400 bg-indigo-500' 
              : 'border-slate-600'
            }
          `}>
            {isSelected && (
              <div className="w-2 h-2 rounded-full bg-white" />
            )}
          </div>
          
          <span className="text-slate-200 text-sm font-medium">
            {option.label}
          </span>
        </div>
        
        {hasVoted && (
          <div className="flex items-center gap-2">
            <span 
              className="text-sm font-bold"
              style={{ color: option.color }}
            >
              {percentage}%
            </span>
            {isSelected && (
              <CheckCircle2 size={16} className="text-emerald-400" />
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
    <div className="bg-slate-900/60 rounded-xl p-6 border border-indigo-500/10">
      {/* Question */}
      <h3 className="text-white font-semibold text-lg mb-2">
        {data.question}
      </h3>
      
      {data.description && (
        <p className="text-slate-500 text-sm mb-5">
          {data.description}
        </p>
      )}

      {/* Options */}
      <div className="space-y-3">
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
      <div className="mt-5 pt-4 border-t border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <Users size={16} />
          <span>{totalVotes.toLocaleString()} votes</span>
        </div>
        
        {hasVoted && (
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
            <CheckCircle2 size={16} />
            <span>Your vote has been recorded</span>
          </div>
        )}
      </div>

      {/* Vote distribution bar */}
      {hasVoted && (
        <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden flex">
          {data.options.map((option, index) => (
            <div
              key={option.id}
              className="h-full transition-all duration-700"
              style={{
                width: `${percentages[index]}%`,
                background: option.color,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PollWidget;
