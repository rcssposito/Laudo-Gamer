import { useState } from 'react';
import { FileText, RotateCcw, Stethoscope, UserRound } from 'lucide-react';

interface ClinicalHeaderProps {
  patientName: string;
  onPatientNameChange: (name: string) => void;
  totalTouched: number;
  totalGames: number;
  viewMode: 'triage' | 'report';
  onSwitchView: (view: 'triage' | 'report') => void;
  onResetAll: () => void;
}

export function ClinicalHeader({
  patientName,
  onPatientNameChange,
  totalTouched,
  totalGames,
  viewMode,
  onSwitchView,
  onResetAll,
}: ClinicalHeaderProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="paper-dossier rounded-sm px-4 py-4 sm:px-7 sm:py-6 mb-5">
      {/* Institutional Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dashed border-[#B8AA92]">
        <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#A81C1C]">
          <Stethoscope className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>IBNTIP - Instituto Brasileiro que Não Te Interessa, Palhaço</span>
        </div>
        <span className="text-[11px] font-mono text-[#5C544B] uppercase tracking-wider">
          Formulário N.º 200-LG • Uso Não-Autorizado
        </span>
      </div>

      {/* Title & Stamp */}
      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Laudo Gamer
            </h1>
            <span className="clinical-stamp-sm">Seus jogos são sintomas</span>
          </div>
          <p className="mt-1.5 text-sm sm:text-base text-[#5C544B] max-w-2xl leading-relaxed">
            Checklist histórica de 200 franquias e motor de julgamento moral irresponsável. Marque
            seu nível de envolvimento e receba um diagnóstico clínico sem responsabilidade emocional.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchView('triage')}
            className={`min-h-[44px] px-3.5 py-2 rounded-sm font-mono text-xs font-semibold uppercase tracking-wider border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
              viewMode === 'triage'
                ? 'bg-[#1E1B18] text-[#FAF6EE] border-[#1E1B18]'
                : 'bg-[#F6EFE2] text-[#1E1B18] border-[#B8AA92] hover:bg-[#EDE3D0]'
            }`}
          >
            1. Triagem ({totalTouched}/{totalGames})
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('report')}
            disabled={totalTouched === 0}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm font-mono text-xs font-semibold uppercase tracking-wider border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
              viewMode === 'report'
                ? 'bg-[#A81C1C] text-[#FAF6EE] border-[#A81C1C] cursor-pointer'
                : totalTouched === 0
                  ? 'bg-[#F6EFE2] text-[#9A8F82] border-[#D3C7B2] cursor-not-allowed opacity-70'
                  : 'bg-[#FAF6EE] text-[#A81C1C] border-[#A81C1C] hover:bg-[#A81C1C]/10 cursor-pointer'
            }`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>2. Prontuário</span>
          </button>
        </div>
      </div>

      {/* Patient Identification & Quick Actions */}
      <div className="mt-5 pt-4 border-t border-dashed border-[#B8AA92] flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="w-full md:max-w-sm">
          <label
            htmlFor="patient-name-input"
            className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5C544B] mb-1.5"
          >
            <UserRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Identificação do Paciente (Apelido / Nick)</span>
          </label>
          <input
            id="patient-name-input"
            type="text"
            maxLength={40}
            value={patientName}
            onChange={(e) => onPatientNameChange(e.target.value)}
            placeholder="Ex.: Gabriel do Dark Souls"
            className="w-full min-h-[44px] px-3 py-2 bg-[#FFFDF8] border border-[#B8AA92] rounded-sm font-mono text-sm text-[#1E1B18] placeholder:text-[#9A8F82] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C]"
          />
        </div>

        {(totalTouched > 0 || confirmReset) && (
          <div className="flex flex-wrap items-center gap-2 relative">
            {totalTouched > 0 && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF6EE] hover:bg-[#A81C1C]/10 border border-[#D3C7B2] hover:border-[#A81C1C] rounded-sm font-mono text-xs font-semibold text-[#5C544B] hover:text-[#A81C1C] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Limpar Ficha</span>
              </button>
            )}

            {confirmReset && (
              <div className="inline-flex items-center gap-1.5 bg-[#FEF2F2] border border-[#A81C1C] rounded-sm px-2.5 py-1">
                <span className="text-[11px] font-mono font-semibold text-[#A81C1C]">
                  Zerar tudo?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="min-h-[34px] px-2 bg-[#A81C1C] text-white font-mono text-[11px] font-bold rounded-sm cursor-pointer"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[34px] px-2 bg-white border border-[#D3C7B2] text-[#1E1B18] font-mono text-[11px] rounded-sm cursor-pointer"
                >
                  Não
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
