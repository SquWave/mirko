export const DEFAULT_INCOME_CATEGORIES = [
    {
        id: 'inc_salary',
        name: 'Maaş & İş Geliri',
        type: 'income',
        icon: 'Briefcase',
        subcategories: ['Maaş', 'Prim & Bonus', 'Yemek & Yol']
    },
    {
        id: 'inc_investment',
        name: 'Finansal & Yatırım Geliri',
        type: 'income',
        icon: 'TrendingUp',
        subcategories: ['Yatırım Karı (Satış)', 'Temettü', 'Faiz Getirisi', 'Kira Geliri']
    },
    {
        id: 'inc_extra',
        name: 'Ek Gelir',
        type: 'income',
        icon: 'Gift',
        subcategories: ['Freelance / Proje', 'Satış', 'Hediye / Destek']
    },
    {
        id: 'inc_other',
        name: 'Geri Ödemeler & Diğer',
        type: 'income',
        icon: 'RefreshCw',
        subcategories: ['Borç Tahsilatı', 'İadeler', 'Diğer']
    }
];

export const DEFAULT_EXPENSE_CATEGORIES = [
    {
        id: 'exp_housing',
        name: 'Yaşam & Konut',
        type: 'expense',
        icon: 'Home',
        subcategories: ['Kira / Aidat', 'Faturalar', 'İletişim', 'Ev Bakımı']
    },
    {
        id: 'exp_food',
        name: 'Gıda & Mutfak',
        type: 'expense',
        icon: 'Utensils',
        subcategories: ['Market / Pazar', 'Restoran / Kafe', 'Sipariş (Online)']
    },
    {
        id: 'exp_transport',
        name: 'Ulaşım',
        type: 'expense',
        icon: 'Bus',
        subcategories: ['Toplu Taşıma', 'Taksi / Araç Çağırma', 'Uzun Mesafe']
    },
    {
        id: 'exp_vehicle',
        name: 'Araç',
        type: 'expense',
        icon: 'Car',
        subcategories: ['Yakıt', 'Bakım & Onarım', 'Sigorta & Kasko', 'Vergi & Ceza', 'Yıkama & Otopark']
    },
    {
        id: 'exp_shopping',
        name: 'Alışveriş & Kişisel',
        type: 'expense',
        icon: 'ShoppingBag',
        subcategories: ['Giyim & Aksesuar', 'Elektronik', 'Kişisel Bakım', 'Ev Eşyası']
    },
    {
        id: 'exp_entertainment',
        name: 'Eğlence & Aktivite',
        type: 'expense',
        icon: 'Film',
        subcategories: ['Dijital Abonelikler', 'Sosyal Aktivite', 'Hobi', 'Tatil']
    },
    {
        id: 'exp_health',
        name: 'Sağlık',
        type: 'expense',
        icon: 'HeartPulse',
        subcategories: ['İlaç / Eczane', 'Doktor / Hastane', 'Sigorta (Sağlık)']
    },
    {
        id: 'exp_financial',
        name: 'Finansal Giderler & Diğer',
        type: 'expense',
        icon: 'CreditCard',
        subcategories: ['Yatırım', 'Kredi Ödemesi', 'Kredi Kartı Ödemesi', 'Eğitim', 'Vergi', 'Diğer']
    }
];

const CATEGORY_EN_BY_ID = {
    inc_salary: 'Salary & Work Income',
    inc_investment: 'Financial & Investment Income',
    inc_extra: 'Extra Income',
    inc_other: 'Reimbursements & Other',
    exp_housing: 'Housing & Living',
    exp_food: 'Food & Groceries',
    exp_transport: 'Transportation',
    exp_vehicle: 'Vehicle',
    exp_shopping: 'Shopping & Personal',
    exp_entertainment: 'Entertainment & Activities',
    exp_health: 'Health',
    exp_financial: 'Financial Expenses & Other',
};

const CATEGORY_EN_BY_NAME = {
    'Maaş & İş Geliri': 'Salary & Work Income',
    'Finansal & Yatırım Geliri': 'Financial & Investment Income',
    'Ek Gelir': 'Extra Income',
    'Geri Ödemeler & Diğer': 'Reimbursements & Other',
    'Yaşam & Konut': 'Housing & Living',
    'Gıda & Mutfak': 'Food & Groceries',
    'Ulaşım': 'Transportation',
    'Araç': 'Vehicle',
    'Alışveriş & Kişisel': 'Shopping & Personal',
    'Eğlence & Aktivite': 'Entertainment & Activities',
    'Sağlık': 'Health',
    'Finansal Giderler & Diğer': 'Financial Expenses & Other',
    'Diğer': 'Other',
    'Diğer / Kategorisiz': 'Other / Uncategorized',
    'Transfer': 'Transfer',
    'Genel': 'General',
};

const SUBCATEGORY_EN_MAP = {
    // Income subcategories
    'Maaş': 'Salary',
    'Prim & Bonus': 'Bonus & Commission',
    'Yemek & Yol': 'Meal & Commute Allowance',
    'Yatırım Karı (Satış)': 'Capital Gains',
    'Temettü': 'Dividends',
    'Faiz Getirisi': 'Interest Income',
    'Kira Geliri': 'Rental Income',
    'Freelance / Proje': 'Freelance / Project',
    'Satış': 'Sales',
    'Hediye / Destek': 'Gift / Family Support',
    'Borç Tahsilatı': 'Debt Collection',
    'İadeler': 'Refunds',
    'Diğer': 'Other',
    // Expense subcategories
    'Kira / Aidat': 'Rent & Dues',
    'Faturalar': 'Utilities & Bills',
    'İletişim': 'Phone & Internet',
    'Ev Bakımı': 'Home Maintenance',
    'Market / Pazar': 'Groceries & Market',
    'Restoran / Kafe': 'Dining & Cafe',
    'Sipariş (Online)': 'Online Food Order',
    'Toplu Taşıma': 'Public Transit',
    'Taksi / Araç Çağırma': 'Taxi / Rideshare',
    'Uzun Mesafe': 'Long Distance Travel',
    'Yakıt': 'Fuel',
    'Bakım & Onarım': 'Maintenance & Repair',
    'Sigorta & Kasko': 'Car Insurance',
    'Vergi & Ceza': 'Tax & Fines',
    'Yıkama & Otopark': 'Car Wash & Parking',
    'Giyim & Aksesuar': 'Clothing & Accessories',
    'Elektronik': 'Electronics',
    'Kişisel Bakım': 'Personal Care',
    'Ev Eşyası': 'Home Goods',
    'Dijital Abonelikler': 'Digital Subscriptions',
    'Sosyal Aktivite': 'Social Activities',
    'Hobi': 'Hobbies',
    'Tatil': 'Vacation & Travel',
    'İlaç / Eczane': 'Pharmacy & Medicine',
    'Doktor / Hastane': 'Doctor & Hospital',
    'Sigorta (Sağlık)': 'Health Insurance',
    'Yatırım': 'Investment',
    'Kredi Ödemesi': 'Loan Payment',
    'Kredi Kartı Ödemesi': 'Credit Card Payment',
    'Eğitim': 'Education',
    'Vergi': 'Taxes',
    // System / fallback labels
    'Transfer': 'Transfer',
    'Gelir': 'Income',
    'Gider': 'Expense',
    'İşlem': 'Transaction',
    'Hızlı İşlem': 'Quick Entry',
    'Genel': 'General',
};

const ALL_DEFAULT_CATEGORIES = [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES];
const CATEGORY_TR_BY_ID = Object.fromEntries(
    ALL_DEFAULT_CATEGORIES.map((cat) => [cat.id, cat.name])
);

/**
 * Translate a default category object, id, or canonical name into TR or EN.
 * Falls back gracefully to the user's custom category name.
 * @param {{ id?: string, name?: string } | string} catOrId
 * @param {'tr' | 'en'} [lang='tr']
 * @returns {string}
 */
export const getCategoryName = (catOrId, lang = 'tr') => {
    if (!catOrId) return '';
    if (typeof catOrId === 'object') {
        const id = catOrId.id;
        const name = catOrId.name || '';
        if (lang === 'en') {
            return CATEGORY_EN_BY_ID[id] || CATEGORY_EN_BY_NAME[name] || name || id || '';
        }
        return CATEGORY_TR_BY_ID[id] || name || id || '';
    }
    if (lang === 'en') {
        return CATEGORY_EN_BY_ID[catOrId] || CATEGORY_EN_BY_NAME[catOrId] || String(catOrId);
    }
    return CATEGORY_TR_BY_ID[catOrId] || String(catOrId);
};

/**
 * Translate a default subcategory canonical name into TR or EN.
 * Falls back gracefully to the user's custom subcategory label.
 * @param {string} subOrId
 * @param {'tr' | 'en'} [lang='tr']
 * @returns {string}
 */
export const getSubcategoryName = (subOrId, lang = 'tr') => {
    if (!subOrId) return '';
    const key = String(subOrId);
    if (lang === 'en') {
        return SUBCATEGORY_EN_MAP[key] || CATEGORY_EN_BY_NAME[key] || key;
    }
    return key;
};
