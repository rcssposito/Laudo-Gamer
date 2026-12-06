import { ArrowLeft, Copy, Download, AlertTriangle, ShieldAlert, FileCheck2 } from 'lucide-react';
import { COMBOS } from '../data/combos';
import type { LaudoResult, UnlockedCombo } from '../types/laudo';
import { ClinicalCharts } from './ClinicalCharts';
import { InsufferabilityGauge } from './InsufferabilityGauge';

interface LaudoReportViewProps {
  result: LaudoResult;
  onBackToTriage: () => void;
  onOpenExportModal: () => void;
  onCopyText: () => void;
}

function getSeverityBadgeClass(severity: UnlockedCombo['severity']): string {
  if (severity === 'critico') {
    return 'bg-[#FEF2F2] text-[#A81C1C] border-[#A81C1C]';
  }
  if (severity === 'grave') {
    return 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]';
  }
  return 'bg-[#EFE8D8] text-[#5C544B] border-[#B8AA92]';
}

export function LaudoReportView({
  result,
  onBackToTriage,
  onOpenExportModal,
  onCopyText,
}: LaudoReportViewProps) {
  return (
    <article className="pb-12">
      {/* Top Action Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBackToTriage}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[#FAF6EE] hover:bg-[#F3EBD9] border border-[#B8AA92] rounded-sm font-mono text-xs font-semibold uppercase tracking-wider text-[#1E1B18] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Editar Jogos ({result.totalTouched}/200)</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyText}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[#FAF6EE] hover:bg-[#F3EBD9] border border-[#B8AA92] rounded-sm font-mono text-xs font-semibold uppercase tracking-wider text-[#1E1B18] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C]"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copiar Texto</span>
          </button>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[#A81C1C] hover:bg-[#881414] rounded-sm font-mono text-xs font-bold uppercase tracking-wider text-[#FAF6EE] shadow-md cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1B18]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Exportar PNG (Stories / Card)</span>
          </button>
        </div>
      </div>

      {/* Main Psychiatric Dossier Sheet */}
      <div className="paper-dossier rounded-sm p-5 sm:p-8 lg:p-10">
        {/* Letterhead & Rubber Stamp */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between pb-6 border-b border-dashed border-[#B8AA92]">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#A81C1C]">
              Documento Clínico Confidencial • Protocolo {result.protocolId}
            </p>
            <h2
              className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              LAUDO PSIQUIÁTRICO GAMER
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-[#5C544B]">
              <span>
                <strong className="text-[#1E1B18]">PACIENTE:</strong> {result.patientName}
              </span>
              <span>
                <strong className="text-[#1E1B18]">EMISSÃO:</strong> {result.issuedAt}
              </span>
              <span>
                <strong className="text-[#1E1B18]">EXPOSIÇÃO:</strong> {result.totalTouched}/
                {result.totalGames} ({result.counts.played}J · {result.counts.beaten}Z ·{' '}
                {result.counts.completed}P)
                {result.totalSubTouched > 0 && ` • +${result.totalSubTouched} títulos`}
              </span>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center pt-1">
            <div className="clinical-stamp text-sm sm:text-base">{result.clinicalStamp}</div>
          </div>
        </div>

        {/* Primary & Secondary Diagnosis + Insufferability Gauge */}
        <section className="py-6 border-b border-dashed border-[#B8AA92] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#A81C1C]">
              {result.primaryArchetype.cidCode}
            </span>
            <h3
              className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.primaryArchetype.name}
            </h3>
            <p
              className="mt-2 text-lg sm:text-xl italic text-[#5C544B]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              “{result.primaryArchetype.tagline}”
            </p>

            {result.secondaryArchetype && (
              <div className="mt-4 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 paper-card-sub rounded-sm font-mono text-xs">
                <span className="font-bold text-[#A81C1C] uppercase">Comorbidade Secundária:</span>
                <span className="font-semibold text-[#1E1B18]">
                  {result.secondaryArchetype.name}
                </span>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-dashed border-[#D3C7B2]">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 bg-[#1E1B18] text-[#FAF6EE] font-bold rounded-sm">
                  ANO MENTAL: {result.mentalYear.year}
                </span>
                <span className="font-bold text-[#1E1B18]">{result.mentalYear.eraLabel}</span>
              </div>
              <p className="mt-1 text-xs italic text-[#5C544B] leading-relaxed">
                {result.mentalYear.caption}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <InsufferabilityGauge insufferability={result.insufferability} />
          </div>
        </section>

        {/* 8 Clinical Indicators */}
        <section className="py-6 border-b border-dashed border-[#B8AA92]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1E1B18]">
              Indicadores de Insanidade & Perfil Clínico
            </h4>
            <span className="font-mono text-[11px] text-[#5C544B]">
              Cálculo ponderado por envolvimento (Joguei / Zerei / 100%)
            </span>
          </div>

          <ClinicalCharts attributes={result.attributes} />
        </section>

        {/* Technical Diagnosis + Contradictions */}
        <section className="py-6 border-b border-dashed border-[#B8AA92] grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1E1B18]">
              Parecer Técnico do Perito
            </h4>
            {result.diagnosisParagraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm sm:text-base text-[#1E1B18] leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#A81C1C] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inconsistências Clínicas</span>
            </h4>

            {result.contradictions.length === 0 ? (
              <div className="paper-card-sub rounded-sm p-3.5 text-xs text-[#5C544B] leading-relaxed">
                Nenhuma contradição absurda detectada: o paciente é tristemente coerente em suas
                próprias escolhas duvidosas.
              </div>
            ) : (
              <div className="space-y-2.5">
                {result.contradictions.map((note) => (
                  <div
                    key={note.id}
                    className="bg-[#FFFBEB] border border-[#D97706] rounded-sm p-3"
                  >
                    <div className="font-mono text-xs font-bold text-[#92400E]">{note.title}</div>
                    <p className="mt-1 text-xs text-[#1E1B18] leading-relaxed">{note.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Unlocked Secret Combos */}
        <section className="py-6 border-b border-dashed border-[#B8AA92]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1E1B18] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-[#A81C1C]" aria-hidden="true" />
              <span>
                Comorbidades Desbloqueadas ({result.unlockedCombos.length}/
                {COMBOS.length})
              </span>
            </h4>
            <span className="font-mono text-[11px] text-[#5C544B]">
              Ativadas por combinações específicas do seu prontuário
            </span>
          </div>

          {result.unlockedCombos.length === 0 ? (
            <div className="paper-card-sub rounded-sm p-4 text-sm text-[#5C544B]">
              Nenhuma combinação secreta foi ativada ainda. Ou seu gosto é disperso demais, ou você
              omitiu os maiores delitos do seu histórico.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.unlockedCombos.map((combo) => (
                <div
                  key={combo.id}
                  className="paper-card-sub rounded-sm p-4 border-l-4 border-l-[#A81C1C]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-bold text-base text-[#1E1B18]">{combo.title}</h5>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-sm border font-mono text-[10px] font-bold uppercase ${getSeverityBadgeClass(
                        combo.severity,
                      )}`}
                    >
                      {combo.severity}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#5C544B] leading-relaxed">
                    {combo.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {combo.matchedGames.map((name) => (
                      <span
                        key={name}
                        className="px-1.5 py-0.5 bg-[#FAF6EE] border border-[#D3C7B2] rounded-sm font-mono text-[10px] text-[#1E1B18]"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Category Exposure Breakdown */}
        <section className="py-6 border-b border-dashed border-[#B8AA92]">
          <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1E1B18] mb-3.5">
            Distribuição por Área de Risco (10 Categorias)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {result.categoryStats.map((cat) => (
              <div key={cat.id} className="paper-card-sub rounded-sm p-2.5">
                <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-[#5C544B]">
                  <span>{cat.code}</span>
                  <span className="font-bold text-[#1E1B18]">
                    {cat.touched}/{cat.total}
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#1E1B18] truncate">
                  {cat.shortName}
                </div>
                <div className="mt-2 h-1.5 bg-[#E5DEC9] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#1E1B18]"
                    style={{ width: `${(cat.touched / cat.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Prescription & Signature */}
        <section className="pt-6">
          <div className="bg-[#FFFDF8] border-2 border-[#A81C1C] rounded-sm p-4 sm:p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#A81C1C]">
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
              <span>Rx / Prescrição Terapêutica Obrigatória</span>
            </div>
            <p
              className="mt-2 text-lg sm:text-xl font-semibold text-[#1E1B18] leading-snug"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.prescription}
            </p>
            <p className="mt-2.5 text-xs font-mono text-[#5C544B]">
              <strong className="text-[#1E1B18]">CONTRAINDICAÇÃO:</strong> {result.contraindication}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-dashed border-[#B8AA92] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between font-mono text-xs text-[#5C544B]">
            <div>
              <div className="font-bold text-[#1E1B18]">
                DR. H. KOJIMA DE TAUBATÉ — CRM-GAMER 00404
              </div>
              <div>Perito em Dependência de Conquistas e Backlog Crônico</div>
            </div>
            <div className="text-[#A81C1C] font-bold uppercase tracking-wider">
              Laudo Gamer • Seus jogos são sintomas.
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
