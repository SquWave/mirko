import React from 'react';
import { BookOpen, Timer, Languages, NotebookPen } from 'lucide-react';
import { useRpg } from '../../rpg/RpgContext';

const PLANNED_ITEMS = [
  { icon: Timer, label: 'XP Ödüllü Pomodoro / Odak Sayacı' },
  { icon: NotebookPen, label: 'Kitap, Sayfa ve Çalışma Günlüğü' },
  { icon: Languages, label: 'Dil Pratiği, Beceri ve Haftalık Grafik' },
];

const KnowledgeView = () => {
  const { statProgress } = useRpg();
  const knowledge = statProgress.knowledge;

  return (
    <div className="space-y-6 pb-8">
      <div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink mb-1.5">
          Zihinsel Gelişim
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Bilgi</h1>
      </div>

      <div className="nb-card p-6 sm:p-8 bg-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-ink" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                Bilgi Modülü Hazırlanıyor
              </h2>
              <p className="text-sm text-ink/70 font-medium">
                Adım 4’te odak sayacı, öğrenme günlüğü ve haftalık analiz bu ekrana eklenecek.
              </p>
            </div>
          </div>

          <div className="nb-card-sm px-4 py-2 bg-sun/35 shrink-0 self-start sm:self-auto">
            <div className="text-[11px] font-bold uppercase text-ink/70">Mevcut Bilgi XP</div>
            <div className="font-display text-xl font-bold text-ink">
              {knowledge.xp} XP · Sv. {knowledge.level}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {PLANNED_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="nb-card-sm p-3.5 bg-cream flex items-center gap-2.5"
              >
                <Icon className="w-4 h-4 text-ink shrink-0" />
                <span className="text-xs font-semibold text-ink">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeView;
