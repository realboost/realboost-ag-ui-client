import React from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  TrendingUp,
  Calendar,
  FileText,
  CheckCircle,
  Home,
  Tag,
  MessageSquare,
  Pin
} from 'lucide-react';

/**
 * Opportunity Summary Widget
 * Displays comprehensive opportunity details with properties of interest
 */
const OpportunitySummaryWidget = ({ data, onPinOpportunity }) => {
  const {
    clientName,
    clientInitials,
    clientEmail,
    clientPhone,
    property,
    propertyType,
    stage,
    stageColor,
    value,
    numericValue,
    probability,
    commission,
    estimatedCommission,
    closeDate,
    lastContact,
    leadSource,
    notes,
    nextAction,
    propertiesOfInterest = [] // Additional properties the client is interested in
  } = data;

  // Stage colors
  const stageColors = {
    lead: { bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/30' },
    qualified: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
    showing: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
    offer: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
    negotiation: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
    closing: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  };

  const colors = stageColors[stage] || stageColors.lead;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-start gap-4">
        {/* Client Avatar */}
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xl shrink-0">
          {clientInitials}
        </div>

        {/* Client Info */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-semibold text-white">{clientName}</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${colors.bg} ${colors.text} ${colors.border} uppercase tracking-wider`}>
              {stage}
            </span>
          </div>

          <div className="flex flex-col gap-1 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <Mail size={14} />
              <a href={`mailto:${clientEmail}`} className="hover:text-indigo-400 transition-colors">
                {clientEmail}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} />
              <a href={`tel:${clientPhone}`} className="hover:text-indigo-400 transition-colors">
                {clientPhone}
              </a>
            </div>
          </div>
        </div>

        {/* Pin Action */}
        {onPinOpportunity && (
          <button
            onClick={() => onPinOpportunity(data)}
            className="p-2 bg-slate-800/60 border border-slate-700/50 rounded-lg text-slate-400 hover:text-blue-400 hover:border-blue-500/30 hover:bg-blue-500/10 transition-all group"
            title="Pin Opportunity to Chat Context"
          >
            <Pin size={20} className="group-hover:fill-blue-400/20" />
          </button>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <DollarSign size={14} />
            <span>Property Value</span>
          </div>
          <div className="text-2xl font-semibold text-white">{value}</div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <TrendingUp size={14} />
            <span>Probability</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-2xl font-semibold text-white">{probability}%</div>
            <div className="flex-1 bg-slate-700/50 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full ${colors.bg.replace('/20', '')} transition-all`}
                style={{ width: `${probability}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <Calendar size={14} />
            <span>Close Date</span>
          </div>
          <div className="text-2xl font-semibold text-white">{closeDate}</div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <DollarSign size={14} />
            <span>Est. Commission</span>
          </div>
          <div className="text-2xl font-semibold text-emerald-400">{estimatedCommission}</div>
        </div>
      </div>

      {/* Primary Property */}
      <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-3">
          <Home size={16} />
          <span>Primary Property</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-start gap-2 text-white">
            <MapPin size={14} className="mt-1 shrink-0 text-slate-400" />
            <span className="font-medium">{property}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Tag size={14} />
            <span>{propertyType}</span>
          </div>
        </div>
      </div>

      {/* Properties of Interest */}
      {
        propertiesOfInterest && propertiesOfInterest.length > 0 && (
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
            <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-3">
              <Home size={16} />
              <span>Properties of Interest</span>
            </div>
            <div className="space-y-3">
              {propertiesOfInterest.map((prop, index) => (
                <div key={index} className="bg-slate-900/40 rounded-lg p-3 border border-slate-700/20">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-2 flex-1">
                      <MapPin size={14} className="mt-1 shrink-0 text-slate-400" />
                      <div>
                        <div className="text-white font-medium text-sm">{prop.address}</div>
                        <div className="text-slate-400 text-xs">{prop.type}</div>
                      </div>
                    </div>
                    <div className="text-indigo-400 font-semibold">{prop.price}</div>
                  </div>
                  {prop.status && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`px-2 py-0.5 rounded-full ${prop.status === 'toured' ? 'bg-blue-500/20 text-blue-400' :
                        prop.status === 'scheduled' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-slate-500/20 text-slate-400'
                        }`}>
                        {prop.status}
                      </span>
                      {prop.notes && (
                        <span className="text-slate-500">{prop.notes}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      }

      {/* Details Section */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="text-slate-400 text-xs mb-1">Lead Source</div>
          <div className="text-white text-sm font-medium">{leadSource}</div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="text-slate-400 text-xs mb-1">Last Contact</div>
          <div className="text-white text-sm font-medium">{lastContact}</div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="text-slate-400 text-xs mb-1">Commission</div>
          <div className="text-white text-sm font-medium">{commission}%</div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
          <div className="text-slate-400 text-xs mb-1">Numeric Value</div>
          <div className="text-white text-sm font-medium">
            ${numericValue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Notes */}
      {
        notes && (
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <MessageSquare size={14} />
              <span>Notes</span>
            </div>
            <div className="text-white text-sm leading-relaxed">{notes}</div>
          </div>
        )
      }

      {/* Next Action */}
      {
        nextAction && (
          <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-xl p-4 border border-indigo-500/30">
            <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-2">
              <CheckCircle size={14} />
              <span>Next Action</span>
            </div>
            <div className="text-white text-sm font-medium">{nextAction}</div>
          </div>
        )
      }
    </div >
  );
};

export default OpportunitySummaryWidget;
