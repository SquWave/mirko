const daysAgoIso = (days, hour = 12, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

export const DEFAULT_DEMO_WIDGETS = [
  'cash_flow',
  'balance_trend',
  'spending_distribution',
  'quick_transaction',
  'credit_card_statements',
];

/**
 * Generates fresh student-focused demo accounts and transactions
 * anchored to the current date so 30-day charts and credit card periods work immediately.
 */
export const createMockData = () => {
  const accounts = [
    {
      id: 'acc_cash',
      name: 'Nakit Cüzdan',
      type: 'cash',
      initialBalance: 1200,
    },
    {
      id: 'acc_bank',
      name: 'Öğrenci Banka Hesabı',
      type: 'bank',
      initialBalance: 4500,
    },
    {
      id: 'acc_cc',
      name: 'Kampüs Kredi Kartı',
      type: 'credit_card',
      initialBalance: 0,
      creditLimit: 15000,
      statementDay: 10,
    },
  ];

  const transactions = [
    // Current 30 days - Income
    {
      id: 'tx_1',
      type: 'income',
      amount: 4500,
      description: 'Aylık Burs ve Aile Desteği',
      category: 'Hediye / Destek',
      date: daysAgoIso(24, 10, 15),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_2',
      type: 'income',
      amount: 3200,
      description: 'Yarı Zamanlı Kampüs Asistanlığı',
      category: 'Maaş',
      date: daysAgoIso(14, 14, 30),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_3',
      type: 'income',
      amount: 1750,
      description: 'Web Tasarım Freelance Proje',
      category: 'Freelance / Proje',
      date: daysAgoIso(5, 17, 0),
      accountId: 'acc_bank',
      toAccountId: null,
    },

    // Current 30 days - Transfers
    {
      id: 'tx_4',
      type: 'transfer',
      amount: 1000,
      description: 'ATM Nakit Çekim',
      category: 'Transfer',
      date: daysAgoIso(20, 13, 10),
      accountId: 'acc_bank',
      toAccountId: 'acc_cash',
    },

    // Current 30 days - Expenses (Bank & Cash)
    {
      id: 'tx_5',
      type: 'expense',
      amount: 2600,
      description: 'Yurt / Ev Kira Payı',
      category: 'Kira / Aidat',
      date: daysAgoIso(22, 9, 45),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_6',
      type: 'expense',
      amount: 640,
      description: 'Haftalık Market Alışverişi',
      category: 'Market / Pazar',
      date: daysAgoIso(18, 18, 20),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_7',
      type: 'expense',
      amount: 320,
      description: 'Öğrenci Akbil ve Metro Yükleme',
      category: 'Toplu Taşıma',
      date: daysAgoIso(16, 8, 30),
      accountId: 'acc_cash',
      toAccountId: null,
    },
    {
      id: 'tx_8',
      type: 'expense',
      amount: 215,
      description: 'Kampüs Kafe ve Kahve',
      category: 'Restoran / Kafe',
      date: daysAgoIso(12, 15, 40),
      accountId: 'acc_cash',
      toAccountId: null,
    },
    {
      id: 'tx_9',
      type: 'expense',
      amount: 420,
      description: 'Telefon ve İnternet Faturası',
      category: 'Faturalar',
      date: daysAgoIso(9, 11, 0),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_10',
      type: 'expense',
      amount: 390,
      description: 'Ders Kitapları ve Fotokopi',
      category: 'Eğitim',
      date: daysAgoIso(7, 13, 25),
      accountId: 'acc_cash',
      toAccountId: null,
    },
    {
      id: 'tx_11',
      type: 'expense',
      amount: 510,
      description: 'Market ve Atıştırmalık',
      category: 'Market / Pazar',
      date: daysAgoIso(3, 19, 15),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_12',
      type: 'expense',
      amount: 280,
      description: 'Arkadaşlarla Akşam Yemeği',
      category: 'Sosyal Aktivite',
      date: daysAgoIso(1, 20, 30),
      accountId: 'acc_cash',
      toAccountId: null,
    },

    // Current 30 days - Credit Card (Single + Installment)
    {
      id: 'tx_13',
      type: 'expense',
      amount: 149,
      description: 'Müzik ve Bulut Abonelikleri',
      category: 'Dijital Abonelikler',
      date: daysAgoIso(11, 10, 0),
      accountId: 'acc_cc',
      toAccountId: null,
    },
    {
      id: 'tx_14',
      type: 'expense',
      amount: 270,
      description: 'Online Yemek Siparişi',
      category: 'Sipariş (Online)',
      date: daysAgoIso(6, 21, 10),
      accountId: 'acc_cc',
      toAccountId: null,
    },
    {
      id: 'tx_15',
      type: 'expense',
      amount: 2400,
      description: 'Çalışma Kulaklığı (3 Taksit)',
      category: 'Elektronik',
      date: daysAgoIso(4, 16, 45),
      accountId: 'acc_cc',
      toAccountId: null,
      installmentCount: 3,
      installmentAmount: 800,
      totalWithInterest: null,
      installmentStartDate: daysAgoIso(4, 16, 45),
    },
    {
      id: 'tx_16',
      type: 'expense',
      amount: 185,
      description: 'Eczane Vitamin Alışverişi',
      category: 'İlaç / Eczane',
      date: daysAgoIso(2, 14, 10),
      accountId: 'acc_cc',
      toAccountId: null,
    },

    // Previous period (35-48 days ago) for trend & comparison charts
    {
      id: 'tx_17',
      type: 'income',
      amount: 4500,
      description: 'Önceki Ay Burs Desteği',
      category: 'Hediye / Destek',
      date: daysAgoIso(48, 10, 0),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_18',
      type: 'expense',
      amount: 2600,
      description: 'Önceki Ay Yurt / Kira',
      category: 'Kira / Aidat',
      date: daysAgoIso(46, 11, 20),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_19',
      type: 'expense',
      amount: 850,
      description: 'Önceki Ay Market Alışverişi',
      category: 'Market / Pazar',
      date: daysAgoIso(40, 17, 30),
      accountId: 'acc_bank',
      toAccountId: null,
    },
    {
      id: 'tx_20',
      type: 'expense',
      amount: 720,
      description: 'Mevsimlik Giyim',
      category: 'Giyim & Aksesuar',
      date: daysAgoIso(36, 15, 0),
      accountId: 'acc_cc',
      toAccountId: null,
    },
  ];

  return { accounts, transactions };
};
