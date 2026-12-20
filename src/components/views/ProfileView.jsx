import React from 'react';
import { User, Lock, CheckCircle2, Database, Calendar, Radar } from 'lucide-react';
import { BADGE_CATEGORIES } from '../../rpg/rpgConfig';
import { useRpg } from '../../rpg/RpgContext';
import { getRpgIcon } from '../../rpg/badgeIcons';

const ProfileView = ({ onLoadDemoData }) => {
  const {
    totalXp,
    levelProgress,
    streak,
    badgeStatuses,
    unlockedCount,
    totalBadgeCount,
  } = useRpg();

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-lime border-2 border-ink mb-1.5">
            Başarılar &amp; Özet
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Profil</h1>
        </div>

        <button
          type="button"
          onClick={onLoadDemoData}
          className="nb-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-sun hover:bg-sun/85 text-sm text-ink self-start sm:self-auto"
        >
          <Database className="w-4 h-4" />
          <span>Demo Verilerini Yeniden Yükle</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="nb-card-sm p-4 bg-sun">
          <div className="text-[11px] font-bold uppercase text-ink/70">Genel Seviye</div>
          <div className="font-display text-2xl font-bold text-ink">
            Sv. {levelProgress.level}
          </div>
        </div>
        <div className="nb-card-sm p-4 bg-lime">
          <div className="text-[11px] font-bold uppercase text-ink/70">Toplam XP</div>
          <div className="font-display text-2xl font-bold text-ink">
            {totalXp.toLocaleString('tr-TR')}
          </div>
        </div>
        <div className="nb-card-sm p-4 bg-coral">
          <div className="text-[11px] font-bold uppercase text-ink/70">Günlük Seri</div>
          <div className="font-display text-2xl font-bold text-ink">{streak.current} gün</div>
        </div>
        <div className="nb-card-sm p-4 bg-card">
          <div className="text-[11px] font-bold uppercase text-ink/70">Kazanılan Rozet</div>
          <div className="font-display text-2xl font-bold text-ink">
            {unlockedCount} / {totalBadgeCount}
          </div>
        </div>
      </div>

      {/* Upcoming Step 5 placeholder note */}
      <div className="nb-card p-5 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cream border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-ink" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Tam Profil Ekranı Adım 5’te Tamamlanacak
            </h2>
            <p className="text-xs sm:text-sm text-ink/70 font-medium">
              Aşağıda mevcut 16 rozet tanımı ve canlı kilit durumları yer alıyor.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cream border-2 border-ink text-xs font-semibold text-ink">
            <Radar className="w-3.5 h-3.5" />
            Radar Grafik
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cream border-2 border-ink text-xs font-semibold text-ink">
            <Calendar className="w-3.5 h-3.5" />
            30 Günlük Takvim
          </span>
        </div>
      </div>

      {/* 4-Category 16-Badge Overview */}
      <div className="space-y-4">
        {BADGE_CATEGORIES.map((category) => {
          const items = badgeStatuses.filter((badge) => badge.category === category.key);
          const categoryUnlocked = items.filter((b) => b.unlocked).length;
          return (
            <section key={category.key} className="nb-card p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg border-2 border-ink ${category.colorClass}`}
                  >
                    {category.label}
                  </span>
                  <span className="text-xs font-medium text-ink/65">{category.description}</span>
                </div>
                <span className="font-display text-xs font-bold text-ink">
                  {categoryUnlocked} / {items.length} açık
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.map((badge) => {
                  const Icon = getRpgIcon(badge.icon);
                  return (
                    <div
                      key={badge.id}
                      className={`nb-card-sm p-3.5 flex items-start gap-3 ${
                        badge.unlocked ? 'bg-card' : 'bg-cream/70 opacity-85'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl border-2 border-ink flex items-center justify-center shrink-0 ${
                          badge.unlocked ? category.colorClass : 'bg-card'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-ink" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-ink leading-tight">
                            {badge.title}
                          </h3>
                          {badge.unlocked ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-lime border border-ink text-ink shrink-0">
                              <CheckCircle2 className="w-3 h-3" />
                              Açık
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-card border border-ink/50 text-ink/70 shrink-0">
                              <Lock className="w-3 h-3" />
                              Kilitli
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink/70 leading-snug">{badge.description}</p>
                        <div className="text-[11px] font-semibold text-ink/60">
                          {badge.progress.current} / {badge.progress.target}{' '}
                          {badge.progress.unit || ''} · {badge.criteriaLabel}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileView;
