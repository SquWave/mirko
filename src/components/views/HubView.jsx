import React, { useState } from 'react';
import {
  Flame,
  Trophy,
  Droplets,
  BookOpen,
  Wallet,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { RPG_STAT_KEYS, RPG_STAT_META } from '../../rpg/rpgConfig';
import { formatActivityTime } from '../../rpg/rpgDemoData';
import { useRpg } from '../../rpg/RpgContext';
import { getRpgIcon } from '../../rpg/badgeIcons';

const QUICK_ACTIONS = [
  {
    id: 'quick_water',
    category: 'health',
    label: '+250 ml Su',
    title: 'Su İçildi',
    description: '250 ml su kaydı eklendi',
    xp: 20,
    icon: Droplets,
    bgClass: 'bg-coral',
  },
  {
    id: 'quick_study',
    category: 'knowledge',
    label: 'Hızlı Çalışma',
    title: 'Kısa Odak Kaydı',
    description: '15 dakikalık ders tekrarı tamamlandı',
    xp: 25,
    icon: BookOpen,
    bgClass: 'bg-sun',
  },
  {
    id: 'quick_finance',
    category: 'wealth',
    label: 'Bütçe Kontrolü',
    title: 'Finans Kontrolü',
    description: 'Günlük harcama özeti gözden geçirildi',
    xp: 25,
    icon: Wallet,
    bgClass: 'bg-lime',
  },
];

const HubView = ({ onNavigate }) => {
  const {
    totalXp,
    levelProgress,
    statProgress,
    streak,
    activities,
    unlockedCount,
    totalBadgeCount,
    nextBadge,
    logAction,
  } = useRpg();

  const [feedback, setFeedback] = useState(null);

  const handleQuickAction = (action) => {
    const result = logAction({
      category: action.category,
      title: action.title,
      description: action.description,
      xp: action.xp,
      source: 'hub_quick_action',
    });
    if (result) {
      setFeedback(result);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink mb-1.5">
            Günlük Merkez
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Bugün
          </h1>
          <p className="text-sm text-ink/70 font-medium mt-0.5">
            Mirko’nun canlı seviye, seri ve gelişim özeti.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('wealth')}
          className="nb-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-card hover:bg-lime text-sm text-ink self-start sm:self-auto"
        >
          <span>Finansa Git</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Feedback Banner (plain static banner — GSAP & confetti arrive in Step 2) */}
      {feedback && (
        <div className="nb-card-sm p-3.5 bg-lime flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start sm:items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-ink shrink-0 mt-0.5 sm:mt-0" />
            <div className="text-sm font-semibold text-ink">
              <span>
                {feedback.activity.title} kaydedildi (+{feedback.activity.xp} XP).
              </span>
              {feedback.leveledUp && (
                <span className="ml-1.5 font-bold underline">
                  Seviye atladın: Seviye {feedback.newLevel}!
                </span>
              )}
              {feedback.unlockedBadges.length > 0 && (
                <span className="ml-1.5 font-bold">
                  Yeni rozet: {feedback.unlockedBadges.map((b) => b.title).join(', ')}.
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline text-ink/80 hover:text-ink self-end sm:self-auto"
          >
            Kapat
          </button>
        </div>
      )}

      {/* Top Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Overall Level Card */}
        <div className="nb-card p-5 bg-sun lg:col-span-2 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink/75 mb-1">
                Genel Seviye
              </div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
                Seviye {levelProgress.level}
              </div>
            </div>
            <div className="nb-card-sm px-3 py-1.5 bg-card text-right shrink-0">
              <div className="text-[11px] font-bold uppercase text-ink/60">Toplam XP</div>
              <div className="font-display text-lg font-bold text-ink">
                {totalXp.toLocaleString('tr-TR')}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-ink">
              <span>
                {levelProgress.currentLevelXp} / {levelProgress.xpForNextLevel} XP
              </span>
              <span>
                Seviye {levelProgress.level + 1}’e {levelProgress.xpRemaining} XP kaldı
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-card border-2 border-ink overflow-hidden">
              <div
                className="h-full bg-ink"
                style={{ width: `${levelProgress.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak & Badges Card */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="nb-card p-4 bg-coral flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink/80">
                Günlük Seri
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-ink">
                {streak.current} gün
              </div>
              <div className="text-[11px] font-semibold text-ink/80 truncate">
                En iyi: {streak.best} gün
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-card border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6 text-ink" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="nb-card p-4 bg-card hover:bg-cream text-left flex items-center justify-between gap-3 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink/65">
                Rozetler
              </div>
              <div className="font-display text-2xl font-bold text-ink">
                {unlockedCount} / {totalBadgeCount}
              </div>
              {nextBadge && (
                <div className="text-[11px] font-semibold text-ink/70 truncate">
                  Sıradaki: {nextBadge.title}
                </div>
              )}
            </div>
            <div className="w-11 h-11 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-ink" />
            </div>
          </button>
        </div>
      </div>

      {/* Three Core Stat Bars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {RPG_STAT_KEYS.map((key) => {
          const meta = RPG_STAT_META[key];
          const progress = statProgress[key];
          const Icon = getRpgIcon(meta.icon);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(key)}
              className="nb-card p-4 bg-card hover:bg-cream text-left space-y-3 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl border-2 border-ink shadow-brutal-sm flex items-center justify-center ${meta.colorClass}`}
                  >
                    <Icon className="w-4 h-4 text-ink" />
                  </div>
                  <div>
                    <div className="font-display text-base font-bold text-ink">{meta.label}</div>
                    <div className="text-[11px] font-semibold text-ink/65">
                      Seviye {progress.level}
                    </div>
                  </div>
                </div>
                <span className="font-display text-sm font-bold text-ink">
                  {progress.xp} XP
                </span>
              </div>

              <div className="space-y-1">
                <div className="w-full h-3 rounded-full bg-cream border-2 border-ink overflow-hidden">
                  <div
                    className={`h-full ${meta.colorClass}`}
                    style={{ width: `${progress.progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-ink/65">
                  <span>
                    {progress.currentLevelXp} / {progress.xpForNextLevel} XP
                  </span>
                  <span>%{progress.progressPercent}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions (minimal Step 1 triggers to verify XP, Level Up, Streak, and Badge unlocks) */}
      <div className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-ink" />
            <h2 className="font-display text-lg font-bold text-ink">Hızlı Aksiyonlar</h2>
          </div>
          <span className="text-xs font-medium text-ink/65">
            XP, seviye ve seri motorunu hemen test edebilirsin.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleQuickAction(action)}
                className={`nb-btn px-3.5 py-3 ${action.bgClass} hover:opacity-90 flex items-center justify-between gap-2 text-ink`}
              >
                <span className="inline-flex items-center gap-2 text-sm font-bold">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{action.label}</span>
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-card border-2 border-ink text-[11px] font-bold shrink-0">
                  +{action.xp} XP
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">Son Aktiviteler</h2>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-cream border-2 border-ink text-ink">
            {activities.length} kayıt
          </span>
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center space-y-1">
            <p className="font-display text-base font-bold text-ink">
              Henüz aktivite kaydı yok
            </p>
            <p className="text-sm text-ink/65">
              Yukarıdaki hızlı aksiyonlarla ilk XP kaydını oluşturabilir veya demo verilerini yükleyebilirsin.
            </p>
          </div>
        ) : (
          <ul className="divide-y-2 divide-ink/10">
            {activities.slice(0, 8).map((activity) => {
              const meta = RPG_STAT_META[activity.category] || RPG_STAT_META.wealth;
              const Icon = getRpgIcon(meta.icon);
              return (
                <li
                  key={activity.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-start sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl border-2 border-ink flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${meta.colorClass}`}
                    >
                      <Icon className="w-4 h-4 text-ink" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-sm font-bold text-ink">
                          {activity.title}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-cream border border-ink/40 text-ink/80">
                          {meta.label}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-xs text-ink/70 font-medium mt-0.5 break-words">
                          {activity.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 text-[11px] font-medium text-ink/55 mt-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{formatActivityTime(activity.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-display text-xs font-bold px-2.5 py-1 rounded-lg bg-lime/60 border-2 border-ink text-ink shrink-0">
                    +{activity.xp} XP
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default HubView;
