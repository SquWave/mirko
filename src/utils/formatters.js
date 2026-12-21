/**
 * Utility functions for formatting values
 */

/**
 * Format a number with the Turkish Lira symbol (₺) consistently in both TR and EN locales.
 * @param {number} value - The value to format
 * @param {boolean} [privacyMode=false] - If true, hides the value
 * @param {string} [locale='tr-TR'] - Active locale ('tr-TR' or 'en-US')
 * @param {Intl.NumberFormatOptions} [options={}] - Optional fraction digit overrides
 * @returns {string} Formatted currency string (e.g., "₺1.234,56" or "₺1,234.56")
 */
export const formatCurrency = (value, privacyMode = false, locale = 'tr-TR', options = {}) => {
    if (privacyMode) return '₺***';
    const numeric = Number(value) || 0;
    const isNegative = numeric < 0;
    const absValue = Math.abs(numeric);
    const formatted = new Intl.NumberFormat(locale, {
        minimumFractionDigits: options.maximumFractionDigits === 0 ? 0 : 2,
        maximumFractionDigits: 2,
        ...options,
    }).format(absValue);
    return isNegative ? `-₺${formatted}` : `₺${formatted}`;
};

/**
 * Format a date for datetime-local input (YYYY-MM-DDTHH:mm)
 * @param {Date|string} dateInput - The date to format
 * @returns {string} Formatted date string
 */
export const formatDateForInput = (dateInput) => {
    const date = dateInput ? (dateInput instanceof Date ? dateInput : new Date(dateInput)) : new Date();
    const pad = (num) => String(num).padStart(2, '0');

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    return `${year}-${month}-${day}T${hours}:${minutes}`;
};
