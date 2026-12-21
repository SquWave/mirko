import React from 'react';
import { X, Check, LayoutGrid, ChevronUp, ChevronDown, GripVertical } from 'lucide-react';
import { WIDGET_REGISTRY, getOrderedWidgets } from './widgetRegistry';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Widget Selector Modal
 * Allows users to select and reorder widgets on Dashboard
 */
const WidgetSelector = ({ isOpen, onClose, enabledWidgets, onToggleWidget, onReorderWidgets }) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  const allWidgets = getOrderedWidgets();

  const enabledOrdered = enabledWidgets
    .map((id) => WIDGET_REGISTRY[id])
    .filter(Boolean);

  const disabledWidgets = allWidgets.filter((w) => !enabledWidgets.includes(w.id));

  const handleMoveUp = (widgetId) => {
    const index = enabledWidgets.indexOf(widgetId);
    if (index > 0) {
      const newOrder = [...enabledWidgets];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      onReorderWidgets(newOrder);
    }
  };

  const handleMoveDown = (widgetId) => {
    const index = enabledWidgets.indexOf(widgetId);
    if (index < enabledWidgets.length - 1) {
      const newOrder = [...enabledWidgets];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      onReorderWidgets(newOrder);
    }
  };

  const renderWidgetItem = (widget, isEnabled, showReorder = false, index = 0, total = 0) => {
    const Icon = widget.icon;
    const widgetName = t(`wealth.widgets.${widget.id}.name`);
    const widgetDesc = t(`wealth.widgets.${widget.id}.description`);

    return (
      <div
        key={widget.id}
        className={`p-3.5 rounded-xl border-2 border-ink flex items-center gap-3 transition-colors ${
          isEnabled ? 'bg-lime/40 shadow-brutal-sm' : 'bg-cream'
        }`}
      >
        {showReorder && (
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => handleMoveUp(widget.id)}
              disabled={index === 0}
              className={`p-1 rounded border border-transparent ${
                index === 0
                  ? 'text-ink/25 cursor-not-allowed'
                  : 'text-ink hover:bg-card hover:border-ink'
              }`}
              aria-label={t('wealth.widgetSelector.moveUp')}
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleMoveDown(widget.id)}
              disabled={index === total - 1}
              className={`p-1 rounded border border-transparent ${
                index === total - 1
                  ? 'text-ink/25 cursor-not-allowed'
                  : 'text-ink hover:bg-card hover:border-ink'
              }`}
              aria-label={t('wealth.widgetSelector.moveDown')}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}

        <div
          className={`p-2 rounded-xl border-2 border-ink shrink-0 ${
            isEnabled ? 'bg-lime text-ink' : 'bg-card text-ink'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-display font-bold text-sm text-ink">{widgetName}</div>
          <div className="text-xs text-ink/70 truncate">{widgetDesc}</div>
        </div>

        <button
          type="button"
          onClick={() => onToggleWidget(widget.id)}
          className={`w-8 h-8 rounded-lg border-2 border-ink flex items-center justify-center transition-colors shrink-0 ${
            isEnabled ? 'bg-lime text-ink' : 'bg-card hover:bg-sun'
          }`}
          aria-label={
            isEnabled
              ? t('wealth.widgetSelector.removeAria', { name: widgetName })
              : t('wealth.widgetSelector.addAria', { name: widgetName })
          }
        >
          {isEnabled && <Check className="w-4 h-4 stroke-[3]" />}
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-ink/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="nb-card w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b-2 border-ink bg-sun flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-card rounded-xl border-2 border-ink">
              <LayoutGrid className="w-5 h-5 text-ink" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                {t('wealth.widgetSelector.title')}
              </h2>
              <p className="text-xs font-medium text-ink/75">
                {t('wealth.widgetSelector.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn p-1.5 bg-card hover:bg-coral text-ink"
            aria-label={t('wealth.widgetSelector.closeAria')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Widget Lists */}
        <div className="flex-1 overflow-y-auto divide-y-2 divide-ink/15">
          {enabledOrdered.length > 0 && (
            <div className="p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-ink/70 mb-3 flex items-center gap-2">
                <GripVertical className="w-3.5 h-3.5" />
                <span>{t('wealth.widgetSelector.activeTitle')}</span>
              </div>
              <div className="space-y-2.5">
                {enabledOrdered.map((widget, index) =>
                  renderWidgetItem(widget, true, true, index, enabledOrdered.length)
                )}
              </div>
            </div>
          )}

          {disabledWidgets.length > 0 && (
            <div className="p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-ink/70 mb-3">
                {t('wealth.widgetSelector.availableTitle')}
              </div>
              <div className="space-y-2.5">
                {disabledWidgets.map((widget) => renderWidgetItem(widget, false))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-ink bg-cream">
          <button
            type="button"
            onClick={onClose}
            className="nb-btn w-full py-2.5 bg-lime hover:bg-lime/85 text-ink font-display text-sm"
          >
            {t('wealth.widgetSelector.done')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WidgetSelector;
