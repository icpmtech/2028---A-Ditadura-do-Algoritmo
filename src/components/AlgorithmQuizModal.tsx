import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCcw } from 'lucide-react';

interface AlgorithmQuizModalProps {
  onClose: () => void;
}

interface Question {
  question: string;
  options: {
    text: string;
    points: number; // Higher points = higher algorithmic dependence
  }[];
}

const QUIZ_QUESTIONS: Question[] = [
  {
    question: 'Com que frequência desbloqueia o seu smartphone por dia sem motivo consciente?',
    options: [
      { text: 'Raramente (menos de 10 vezes)', points: 1 },
      { text: 'Algumas vezes (entre 10 e 40 vezes)', points: 3 },
      { text: 'Constantemente (mais de 60 vezes por dia)', points: 5 }
    ]
  },
  {
    question: 'Quando vê uma notícia indignante ou chocante nas redes sociais, qual é a sua reação imediata?',
    options: [
      { text: 'Verifico a veracidade noutras fontes antes de reagir', points: 1 },
      { text: 'Sinto irritação mas evito comentar', points: 3 },
      { text: 'Partilho ou comento de imediato para manifestar revolta', points: 5 }
    ]
  },
  {
    question: 'Tem notificações ativas (som/vibração) para todas as aplicações de mensagens e redes sociais?',
    options: [
      { text: 'Não, desativei quase todas para manter a paz mental', points: 1 },
      { text: 'Apenas para mensagens diretas de amigos', points: 3 },
      { text: 'Sim, para tudo — não quero perder nenhuma novidade', points: 5 }
    ]
  },
  {
    question: 'Como se sente quando passa 24 horas sem aceder a nenhuma rede social?',
    options: [
      { text: 'Calmo, produtivo e liberto', points: 1 },
      { text: 'Um pouco curioso ou entediado ao fim do dia', points: 3 },
      { text: 'Ansioso, com medo de estar a perder algo importante (FOMO)', points: 5 }
    ]
  },
  {
    question: 'Costuma ler os termos de privacidade ou restringe o rastreio de dados nas aplicações?',
    options: [
      { text: 'Sempre que possível recuso cookies de rastreio e uso VPN', points: 1 },
      { text: 'De vez em quando ajusto definições básicas', points: 3 },
      { text: 'Aceito sempre tudo rapidamente para avançar', points: 5 }
    ]
  }
];

export const AlgorithmQuizModal: React.FC<AlgorithmQuizModalProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleSelectOption = (points: number) => {
    const nextPoints = totalPoints + points;
    setTotalPoints(nextPoints);
    if (currentStep < QUIZ_QUESTIONS.length - 1) {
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

  // Diagnosis calculation
  const getDiagnosis = () => {
    if (totalPoints <= 8) {
      return {
        title: 'Resistente Digital (Soberano)',
        badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        description: 'Parabéns! Mantém o controlo consciente sobre a tua atenção. Consegues impor limites claros e resistir aos ganchos dopaminérgicos do algoritmo.',
        recommendations: [
          'Continue a apoiar ferramentas de código aberto e encriptação.',
          'Partilhe a sua experiência com amigos e familiares vulneráveis.'
        ]
      };
    } else if (totalPoints <= 18) {
      return {
        title: 'Cidadão em Risco de Dependência Moderada',
        badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
        description: 'O algoritmo já conquistou fatias importantes do teu tempo livre. Sentes picos de ansiedade quando o telemóvel não está por perto e és frequentemente fisgado por títulos sensacionalistas.',
        recommendations: [
          'Desative todas as notificações não essenciais nas próximas 48 horas.',
          'Experimente colocar o ecrã do telemóvel a preto e branco para reduzir o estímulo visual.'
        ]
      };
    } else {
      return {
        title: 'Prisioneiro do Feed (Dependência Crítica)',
        badgeColor: 'text-red-400 bg-red-500/10 border-red-500/30',
        description: 'Alerta máximo! A tua atenção está a ser totalmente monetizada por corporações. O teu córtex pré-frontal está refém de ciclos de dopamina e as câmaras de eco moldam a tua visão do mundo.',
        recommendations: [
          'Faça um jejum digital total de 3 dias no próximo fim de semana.',
          'Elimine aplicações de scroll infinito do ecrã principal do smartphone.',
          'Leia o capítulo 4 deste livro e inicie a desobediência algorítmica hoje.'
        ]
      };
    }
  };

  const diagnosis = getDiagnosis();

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
                Simulador de Dependência • Pergunta {currentStep + 1} de {QUIZ_QUESTIONS.length}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {Math.round(((currentStep + 1) / QUIZ_QUESTIONS.length) * 100)}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full mb-8 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-red-600 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
              ></div>
            </div>

            <h3 className="font-serif-book text-2xl font-bold text-slate-100 mb-6 leading-snug">
              {QUIZ_QUESTIONS[currentStep].question}
            </h3>

            <div className="space-y-3">
              {QUIZ_QUESTIONS[currentStep].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(opt.points)}
                  className="w-full text-left p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/10 text-slate-200 transition-all text-sm font-medium flex items-center justify-between group"
                >
                  <span>{opt.text}</span>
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
              <span className="text-xs uppercase font-mono text-slate-400 tracking-widest">Diagnóstico Concluído</span>
              <h3 className="font-serif-book text-3xl font-bold text-slate-100 mt-1">O Teu Perfil Algorítmico</h3>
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
                <span>Recomendações de Desobediência</span>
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
                <span>Refazer Teste</span>
              </button>

              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm shadow-lg transition-colors"
              >
                Fechar Simulador
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
