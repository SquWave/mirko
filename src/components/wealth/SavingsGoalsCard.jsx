import React, { useState, useMemo } from 'react';
import {
  PiggyBank,
  Plus,
  X,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Compass,
  Headphones,
  Target,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const GOAL_ICON_MAP = {
  ShieldCheck,
  Compass,
  Headphones,
  PiggyBank,
  Target,
};

const ACCENT_OPTIONS = [
  { key: 'lime', label: 'Yeşil', bgClass: 'bg-lime' },
  { key: 'sun', label: 'Sarı', bgClass: 'bg-sun' },
  { key: 'coral', label: 'Mercan', bgClass: 'bg-coral' },
];

const ACCENT_BG_MAP = {
  lime: 'bg-lime',
  sun: 'bg-sun',
  coral: 'bg-coral',
};

const QUICK_CONTRIBUTION_AMOUNTS = [100, 250, 500];

const SavingsGoalsCard = ({
  goals = [],
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
  privacyMode = false,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialAmount, setInitialAmount] = useState('');
  const [accent, setAccent] = useState('lime');
  const [formError, setFormError] = useState('');
  const [customAmounts, setCustomAmounts] = useState({});

  const totals = useMemo(() => {
    const saved = goals.reduce((sum, g) => sum + Math.max(0, Number(g.currentAmount) || 0), 0);
    const target = goals.reduce((sum, g) => sum + Math.max(0, Number(g.targetAmount) || 0), 0);
    const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    return { saved, target, percent };
  }, [goals]);

  const handleCreateGoal = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedTarget = Number(targetAmount);
    const parsedInitial = initialAmount
      ? Math.max(0, Number(initialAmount) || 0)
      : 0;

    if (!trimmedName) {
      setFormError('Lütfen bir hedef adı gir.');
      return;
    }
    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setFormError('Hedef tutar 0 TL üzerinde olmalı.');
      return;
    }

    const safeTarget = Math.round(parsedTarget);
    const safeInitial = Math.min(safeTarget, Math.round(parsedInitial));

    onAddGoal({
      name: trimmedName,
      targetAmount: safeTarget,
      currentAmount: safeInitial,
      accent,
      icon: 'Target',
      createdAt: new Date().toISOString(),
    });

    setName('');
    setTargetAmount('');
    setInitialAmount('');
    setAccent('lime');
    setFormError('');
    setShowForm(false);
  };

  const handleCustomSubmit = (e, goal) => {
    e.preventDefault();
    const current = Math.max(0, Number(goal.currentAmount) || 0);
    const target = Math.max(1, Number(goal.targetAmount) || 1);
    if (current >= target) return;

    const raw = customAmounts[goal.id];
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onContributeGoal(goal, Math.round(parsed));
    setCustomAmounts((prev) => ({ ...prev, [goal.id]: '' }));
  };

  return (
    <section className="nb-card p-4 sm:p-5 bg-card space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
            <PiggyBank className="w-6 h-6 text-ink" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
                Birikim Hedefleri
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink">
                <Sparkles className="w-3 h-3 shrink-0" />
                +30 Finans XP
              </span>
            </div>
            <p className="text-xs sm:text-sm text-ink/70 font-medium">
              Hedefine en az 50 ₺ katkı yaptığında birikimin büyür ve +30 Finans XP kazanırsın.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormError('');
          }}
          className={`nb-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm text-ink self-start sm:self-auto shrink-0 ${
            showForm ? 'bg-coral' : 'bg-lime hover:bg-lime/85'
          }`}
        >
          {showForm ? (
            <>
              <X className="w-4 h-4" />
              <span>Vazgeç</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Yeni Hedef</span>
            </>
          )}
        </button>
      </div>

      {/* Overall Totals Strip */}
      {goals.length > 0 && (
        <div className="nb-card-sm p-3.5 bg-cream flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xs font-bold uppercase tracking-wider text-ink/65">
              Toplam Birikim:
            </span>
            <span className="font-display text-lg font-bold text-ink">
              {formatCurrency(totals.saved, privacyMode)}
            </span>
            <span className="text-xs font-semibold text-ink/65">
              / {formatCurrency(totals.target, privacyMode)}
            </span>
          </div>
          <div className="flex items-center gap-2.5 sm:min-w-[180px]">
            <div className="flex-1 h-3 rounded-full bg-card border-2 border-ink overflow-hidden">
              <div
                className="h-full bg-lime"
                style={{ width: `${totals.percent}%` }}
              />
            </div>
            <span className="font-display text-xs font-bold text-ink shrink-0">
              %{totals.percent}
            </span>
          </div>
        </div>
      )}

      {/* New Goal Form */}
      {showForm && (
        <form
          onSubmit={handleCreateGoal}
          className="nb-card-sm p-4 bg-cream space-y-3"
        >
          <div className="font-display text-sm font-bold text-ink">Yeni Birikim Hedefi</div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              placeholder="Hedef adı (örn. Laptop Yenileme)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="nb-input w-full sm:col-span-3"
              maxLength={60}
            />
            <input
              type="number"
              min="1"
              step="any"
              placeholder="Hedef tutar (₺)"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="nb-input w-full"
            />
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Başlangıç tutarı (₺, isteğe bağlı)"
              value={initialAmount}
              onChange={(e) => setInitialAmount(e.target.value)}
              className="nb-input w-full"
            />
            <div className="flex items-center gap-1.5">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setAccent(opt.key)}
                  className={`flex-1 py-2 rounded-xl border-2 text-xs font-bold transition-colors ${
                    opt.bgClass
                  } ${
                    accent === opt.key
                      ? 'border-ink shadow-brutal-sm text-ink'
                      : 'border-ink/30 text-ink/70 hover:border-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p className="text-xs font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2.5 py-1.5">
              {formError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="nb-btn px-4 py-2 bg-lime hover:bg-lime/85 text-sm text-ink"
            >
              Hedefi Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Goals Grid / Empty State */}
      {goals.length === 0 ? (
        <div className="py-8 px-4 rounded-2xl bg-cream border-2 border-dashed border-ink/25 text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-card border-2 border-ink shadow-brutal-sm flex items-center justify-center mx-auto">
            <Target className="w-5 h-5 text-ink" />
          </div>
          <p className="font-display text-base font-bold text-ink">
            Henüz birikim hedefin yok
          </p>
          <p className="text-xs sm:text-sm text-ink/70 font-medium max-w-sm mx-auto">
            İlk birikim hedefini ekleyerek düzenli tasarruf yapabilir ve her katkıda +30 Finans XP kazanabilirsin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {goals.map((goal) => {
            const Icon = GOAL_ICON_MAP[goal.icon] || Target;
            const accentBg = ACCENT_BG_MAP[goal.accent] || 'bg-lime';
            const current = Math.max(0, Number(goal.currentAmount) || 0);
            const target = Math.max(1, Number(goal.targetAmount) || 1);
            const percent = Math.min(100, Math.round((current / target) * 100));
            const isCompleted = current >= target;

            return (
              <div
                key={goal.id}
                className="nb-card-sm p-4 bg-cream/65 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0 ${accentBg}`}
                      >
                        <Icon className="w-4 h-4 text-ink" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold text-ink leading-tight break-words">
                          {goal.name}
                        </h3>
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-lime border border-ink text-ink">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            Tamamlandı
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      className="p-1.5 rounded-lg border-2 border-transparent hover:border-ink hover:bg-coral/40 text-ink/60 hover:text-ink transition-colors shrink-0"
                      title="Hedefi sil"
                      aria-label={`${goal.name} hedefini sil`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Amounts & Percentage */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-ink">
                      <span className="truncate">
                        {formatCurrency(current, privacyMode)}
                        <span className="font-semibold text-ink/60">
                          {' '}
                          / {formatCurrency(target, privacyMode)}
                        </span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-card border border-ink text-[11px] shrink-0">
                        %{percent}
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-card border-2 border-ink overflow-hidden">
                      <div
                        className={`h-full ${accentBg}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Contributions + Custom Input (hidden once goal reaches 100%) */}
                <div className="space-y-2 pt-2 border-t-2 border-ink/10">
                  {isCompleted ? (
                    <div className="nb-card-sm bg-lime/60 px-3 py-2 flex items-center justify-center gap-1.5 text-xs font-bold text-ink">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Hedef tamamlandı (%100)</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-[11px] font-semibold text-ink/65">
                        Kalan: {formatCurrency(Math.max(0, target - current), privacyMode)}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {QUICK_CONTRIBUTION_AMOUNTS.map((amount) => (
                          <button
                            key={amount}
                            type="button"
                            onClick={() => onContributeGoal(goal, amount)}
                            className="nb-btn py-1.5 px-1 text-[11px] bg-card hover:bg-lime text-ink whitespace-nowrap"
                          >
                            +{amount} ₺
                          </button>
                        ))}
                      </div>

                      <form
                        onSubmit={(e) => handleCustomSubmit(e, goal)}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="number"
                          min="1"
                          step="any"
                          placeholder="Özel ₺"
                          value={customAmounts[goal.id] || ''}
                          onChange={(e) =>
                            setCustomAmounts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                          }
                          className="nb-input py-1.5 px-2.5 text-xs flex-1 min-w-0"
                        />
                        <button
                          type="submit"
                          className="nb-btn py-1.5 px-3 text-xs bg-sun hover:bg-sun/85 text-ink shrink-0"
                        >
                          Ekle
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default SavingsGoalsCard;
