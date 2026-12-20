import React from 'react';

const EmptyState = ({ image, icon: Icon, title, description, action }) => {
  return (
    <div className="nb-card p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-3">
      {image ? (
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl border-2 border-ink bg-cream overflow-hidden p-2">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-contain"
          />
        </div>
      ) : Icon ? (
        <div className="w-20 h-20 rounded-2xl border-2 border-ink bg-sun shadow-brutal-sm flex items-center justify-center">
          <Icon className="w-9 h-9 text-ink" strokeWidth={2.25} />
        </div>
      ) : null}
      <div className="space-y-1 max-w-sm">
        <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
        {description && <p className="text-sm text-ink/70 font-medium">{description}</p>}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
};

export default EmptyState;
