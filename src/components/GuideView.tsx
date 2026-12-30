import { useState } from 'react';
import { GRADING_GUIDES, PHOTO_TIPS } from '../data/gradingGuide.ts';
import type { GradingCompany } from '../types/card.ts';
import { GRADE_EQUIVALENCE_TIERS } from '../utils/grading.ts';

type GuideTab = GradingCompany | 'comparativo';

interface GuideViewProps {
  defaultGrader: GradingCompany;
}

export function GuideView({ defaultGrader }: GuideViewProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>(defaultGrader);

  const selectedGuide =
    activeTab !== 'comparativo' ? GRADING_GUIDES[activeTab] : null;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Guia de notas (PSA, BGS e TAG)
        </h1>
        <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Entenda o que as principais graduadoras profissionais avaliam em cada faixa de
          conservação antes de enviar sua carta.
        </p>
      </div>

      {/* Seletor de graduadora */}
      <div
        role="tablist"
        aria-label="Selecionar graduadora"
        className="flex flex-wrap items-center gap-1.5 rounded-xl bg-pink-50 p-1.5 w-full sm:w-fit dark:bg-[#241720]"
      >
        {(['PSA', 'BGS', 'TAG', 'comparativo'] as GuideTab[]).map((tab) => {
          const isSelected = activeTab === tab;
          const label = tab === 'comparativo' ? 'Comparativo' : tab;
          return (
            <button
              key={tab}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-5 py-2 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 ${
                isSelected
                  ? 'bg-white text-slate-950 shadow-sm dark:bg-[#2B1C26] dark:text-white'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {selectedGuide ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {selectedGuide.fullName}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {selectedGuide.tagline}
            </p>
            <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
              {selectedGuide.scaleSummary}
            </p>
            <ul className="mt-4 space-y-2 border-t border-pink-200/75 pt-4 text-sm text-slate-600 dark:border-[#33202D] dark:text-slate-300">
              {selectedGuide.highlights.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span aria-hidden="true" className="text-pink-700 dark:text-pink-400">
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-pink-200/75 bg-white dark:border-[#33202D] dark:bg-[#1C1219]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-pink-200/75 bg-pink-50/50 text-xs font-semibold text-slate-600 dark:border-[#33202D] dark:bg-[#241720]/70 dark:text-slate-300">
                    <th className="px-5 py-3.5">Grau</th>
                    <th className="px-5 py-3.5">Classificação</th>
                    <th className="px-5 py-3.5">Centralização</th>
                    <th className="px-5 py-3.5">Critérios visuais</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-100 dark:divide-[#33202D]">
                  {selectedGuide.rows.map((row) => (
                    <tr key={row.grade} className="align-top">
                      <td className="px-5 py-4 font-mono font-bold text-slate-950 whitespace-nowrap dark:text-white">
                        {row.grade}
                      </td>
                      <td className="px-5 py-4 font-semibold text-pink-700 whitespace-nowrap dark:text-pink-400">
                        {row.label}
                      </td>
                      <td className="px-5 py-4 font-mono text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {row.centering}
                      </td>
                      <td className="px-5 py-4 space-y-1 text-slate-600 dark:text-slate-300">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {row.description}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{row.details}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-pink-200/75 bg-white dark:border-[#33202D] dark:bg-[#1C1219]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-pink-200/75 bg-pink-50/50 text-xs font-semibold text-slate-600 dark:border-[#33202D] dark:bg-[#241720]/70 dark:text-slate-300">
                  <th className="px-5 py-3.5">Categoria</th>
                  <th className="px-5 py-3.5">PSA</th>
                  <th className="px-5 py-3.5">BGS</th>
                  <th className="px-5 py-3.5">TAG</th>
                  <th className="px-5 py-3.5">Resumo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-100 dark:divide-[#33202D]">
                {GRADE_EQUIVALENCE_TIERS.map((tier) => (
                  <tr key={tier.id} className="align-top">
                    <td className="px-5 py-4 font-display font-bold text-slate-950 whitespace-nowrap dark:text-white">
                      {tier.title}
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-800 whitespace-nowrap dark:text-slate-200">
                      {tier.psaLabel}
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-800 whitespace-nowrap dark:text-slate-200">
                      {tier.bgsLabel}
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-800 whitespace-nowrap dark:text-slate-200">
                      {tier.tagLabel}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {tier.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dicas práticas de fotografia */}
      <section className="space-y-4 border-t border-pink-200/75 pt-8 dark:border-[#33202D]">
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
          Como fotografar melhor para a pré-avaliação
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PHOTO_TIPS.map((tip) => (
            <div
              key={tip.title}
              className="rounded-xl border border-pink-200/75 bg-white p-5 dark:border-[#33202D] dark:bg-[#1C1219]"
            >
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {tip.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tip.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
