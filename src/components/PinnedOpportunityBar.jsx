import React from 'react';
import { Pin, X, ChevronRight, DollarSign, Calendar, TrendingUp, User } from 'lucide-react';

/**
 * Pinned Opportunity Bar
 * Displays at the top of the chat to show the current opportunity context
 */
const PinnedOpportunityBar = ({ opportunity, onViewDetails, onUnpin }) => {
  if (!opportunity) return null;

  // Get stage color
  const stageColors = {
    lead: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    qualified: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    showing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    offer: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    negotiation: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    closing: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  };

  const stageColor = stageColors[opportunity.stage] || stageColors.lead;

  return (
    <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-b border-indigo-500/20 px-4 py-3">
      <div className="flex items-center gap-3">
        {/* Pin Icon */}
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 shrink-0">
          <Pin size={14} className="transform rotate-45" />
        </div>

        {/* Opportunity Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-white text-sm truncate">
              {opportunity.clientName}
            </h3>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${stageColor} uppercase tracking-wider`}>
              {opportunity.stage}
            </span>
          </div>
          
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <User size={12} />
              <span className="truncate max-w-[200px]">{opportunity.property}</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign size={12} />
              <span>{opportunity.value}</span>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp size={12} />
              <span>{opportunity.probability}%</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={12} />
              <span>{opportunity.closeDate}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* View Details Button */}
          <button
            onClick={onViewDetails}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border border-indigo-500/30 transition-all flex items-center gap-1.5"
          >
            View Details
            <ChevronRight size={12} />
          </button>

          {/* Unpin Button */}
          <button
            onClick={onUnpin}
            className="w-7 h-7 rounded-lg bg-slate-800/60 flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-500/20 transition-all"
            title="Unpin opportunity"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Context Indicator */}
      <div className="mt-2 flex items-center gap-2 text-[10px] text-indigo-400">
        <div className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
        <span>All messages will use this opportunity as context</span>
      </div>
    </div>
  );
};

export default PinnedOpportunityBar;
