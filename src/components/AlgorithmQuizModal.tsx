import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck, RefreshCcw } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationContext';

interface AlgorithmQuizModalProps {
  onClose: () => void;
}

interface QuestionSpec {
  questionKey: string;
  options: {
    textKey: string;
    points: number;
  }[];
}

const QUIZ_QUESTION_SPECS: QuestionSpec[] = [
  {
    questionKey: 'quiz_q1',
    options: [
      { textKey: 'quiz_q1_o1', points: 1 },
      { textKey: 'quiz_q1_o2', points: 3 },
      { textKey: 'quiz_q1_o3', points: 5 }
    ]
  },
  {
    questionKey: 'quiz_q2',
    options: [
      { textKey: 'quiz_q2_o1', points: 1 },
      { textKey: 'quiz_q2_o2', points: 3 },
      { textKey: 'quiz_q2_o3', points: 5 }
    ]
  },
  {
    questionKey: 'quiz_q3',
    options: [
      { textKey: 'quiz_q3_o1', points: 1 },
      { textKey: 'quiz_q3_o2', points: 3 },
      { textKey: 'quiz_q3_o3', points: 5 }
    ]
  },
  {
    questionKey: 'quiz_q4',
    options: [
      { textKey: 'quiz_q4_o1', points: 1 },
      { textKey: 'quiz_q4_o2', points: 3 },
      { textKey: 'quiz_q4_o3', points: 5 }
    ]
  },
  {
    questionKey: 'quiz_q5',
    options: [
      { textKey: 'quiz_q5_o1', points: 1 },
      { textKey: 'quiz_q5_o2', points: 3 },
      { textKey: 'quiz_q5_o3', points: 5 }
    ]
  }
];

export const AlgorithmQuizModal: React.FC<AlgorithmQuizModalProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const { t } = useTranslation();

  const handleSelectOption = (points: number) => {
    const nextPoints = totalPoints + points;
    setTotalPoints(nextPoints);
    if (currentStep < QUIZ_QUESTION_SPECS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setTotalPoints(0);
    setIsCompleted(false);
  };

  const getDiagnosis = () => {
    if (totalPoints <= 8) {
      return {
        title: t('quiz_d1_title'),
        badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        description: t('quiz_d1_desc'),
        recommendations: [t('quiz_d1_r1'), t('quiz_d1_r2')]
      };
    } else if (totalPoints <= 18) {
      return {
        title: t('quiz_d2_title'),
        badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
        description: t('quiz_d2_desc'),
        recommendations: [t('quiz_d2_r1'), t('quiz_d2_r2')]
      };
    } else {
      return {
        title: t('quiz_d3_title'),
        badgeColor: 'text-red-400 bg-red-500/10 border-red-500/30',
        description: t('quiz_d3_desc'),
        recommendations: [t('quiz_d3_r1'), t('quiz_d3_r2'), t('quiz_d3_r3')]
      };
    }
  };

  const diagnosis = getDiagnosis();
  const activeQuestion = QUIZ_QUESTION_SPECS[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#121622] border border-amber-500/30 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl text-slate-100 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isCompleted ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase font-mono text-amber-400 font-semibold tracking-widest">
                {t('quiz_header', 'Simulador de Dependência • Pergunta')} {currentStep + 1} {t('reader_of', 'de')} {QUIZ_QUESTION_SPECS.length}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {Math.round(((currentStep + 1) / QUIZ_QUESTION_SPECS.length) * 100)}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full mb-8 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-red-600 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / QUIZ_QUESTION_SPECS.length) * 100}%` }}
              ></div>
            </div>

            <h3 className="font-serif-book text-2xl font-bold text-slate-100 mb-6 leading-snug">
              {t(activeQuestion.questionKey)}
            </h3>

            <div className="space-y-3">
              {activeQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(opt.points)}
                  className="w-full text-left p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/10 text-slate-200 transition-all text-sm font-medium flex items-center justify-between group"
                >
                  <span>{t(opt.textKey)}</span>
                  <span className="w-6 h-6 rounded-full bg-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 flex items-center justify-center text-xs font-bold text-slate-400 transition-colors">
                    {idx + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-lg">
              <Sparkles className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs uppercase font-mono text-slate-400 tracking-widest">
                {t('quiz_done', 'Diagnóstico Concluído')}
              </span>
              <h3 className="font-serif-book text-3xl font-bold text-slate-100 mt-1">
                {t('quiz_profile', 'O Teu Perfil Algorítmico')}
              </h3>
            </div>

            <div className={`p-4 rounded-2xl border ${diagnosis.badgeColor} inline-block font-serif-book text-xl font-bold`}>
              {diagnosis.title}
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed px-4">
              {diagnosis.description}
            </p>

            <div className="text-left bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase text-amber-400 tracking-wider flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4" />
                <span>{t('quiz_rec_title', 'Recomendações de Desobediência')}</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                {diagnosis.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={handleRestart}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm flex items-center justify-center space-x-2 transition-colors"
              >
                <RefreshCcw className="w-4 h-4" />
                <span>{t('quiz_restart', 'Refazer Teste')}</span>
              </button>

              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm shadow-lg transition-colors"
              >
                {t('quiz_close', 'Fechar Simulador')}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
