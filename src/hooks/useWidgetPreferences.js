import { useState, useEffect, useCallback } from 'react';
import { WIDGET_REGISTRY } from '../components/dashboard/widgetRegistry';

const WIDGET_PREFS_KEY = 'mirko_widget_preferences';

const readWidgetPreferences = () => {
  try {
    const raw = localStorage.getItem(WIDGET_PREFS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => Boolean(WIDGET_REGISTRY[id]));
  } catch (error) {
    console.error('Error reading widget preferences from localStorage:', error);
    return [];
  }
};

/**
 * Hook for managing user's dashboard widget preferences in localStorage.
 */
export const useWidgetPreferences = () => {
  const [enabledWidgets, setEnabledWidgets] = useState(readWidgetPreferences);

  useEffect(() => {
    try {
      localStorage.setItem(WIDGET_PREFS_KEY, JSON.stringify(enabledWidgets));
    } catch (error) {
      console.error('Error saving widget preferences to localStorage:', error);
    }
  }, [enabledWidgets]);

  const toggleWidget = useCallback((widgetId) => {
    if (!WIDGET_REGISTRY[widgetId]) return;
    setEnabledWidgets((prev) =>
      prev.includes(widgetId) ? prev.filter((id) => id !== widgetId) : [...prev, widgetId]
    );
  }, []);

  const setWidgets = useCallback((widgetIds) => {
    const validIds = (widgetIds || []).filter((id) => Boolean(WIDGET_REGISTRY[id]));
    setEnabledWidgets(validIds);
  }, []);

  return {
    enabledWidgets,
    toggleWidget,
    setWidgets,
  };
};
