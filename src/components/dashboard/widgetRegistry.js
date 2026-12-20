import { Wallet, TrendingUp, PieChart, ArrowRightLeft, CreditCard } from 'lucide-react';

/**
 * Widget Registry
 * Defines all available widgets with their metadata
 */
export const WIDGET_REGISTRY = {
    balance_trend: {
        id: 'balance_trend',
        name: 'Bakiye Eğilimi',
        description: 'Son 30 günlük bakiye grafiği',
        icon: TrendingUp,
        order: 1
    },
    cash_flow: {
        id: 'cash_flow',
        name: 'Nakit Akışı',
        description: 'Net durum, toplam gelir ve gider',
        icon: ArrowRightLeft,
        order: 2
    },
    spending_distribution: {
        id: 'spending_distribution',
        name: 'Harcama Dağılımı',
        description: 'Kategorilere göre harcama pasta grafiği',
        icon: PieChart,
        order: 3
    },
    quick_transaction: {
        id: 'quick_transaction',
        name: 'Hızlı İşlem & Son İşlemler',
        description: 'Hızlı işlem ekleme ve son 5 işlem',
        icon: Wallet,
        order: 4
    },
    credit_card_statements: {
        id: 'credit_card_statements',
        name: 'Kart Ekstreleri',
        description: 'Kredi kartı dönemsel harcama özeti',
        icon: CreditCard,
        order: 5
    }
};

/**
 * Get ordered list of all widgets
 */
export const getOrderedWidgets = () => {
    return Object.values(WIDGET_REGISTRY).sort((a, b) => a.order - b.order);
};
