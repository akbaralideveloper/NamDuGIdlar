import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { CERTIFICATION_QUIZ, GUIDE_DISTRIBUTION_STATS } from '../data/academyData';

export function CertificationSimulator() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const activeQuestion = CERTIFICATION_QUIZ[currentIndex];
  const selectedOption = selectedAnswers[activeQuestion.id];
  const isAnswered = selectedOption !== undefined;
  const isCorrect = isAnswered && selectedOption === activeQuestion.correctIndex;

  const totalAnswered = Object.keys(selectedAnswers).length;
  const totalCorrect = CERTIFICATION_QUIZ.reduce((acc, q) => {
    return selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentIndex < CERTIFICATION_QUIZ.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  return (
    <section id="sertifikatlash" className="py-20 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-950">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Interactive Certification Practice Simulator */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
                  Sertifikatlash Imtihoni Simulyatori
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
                  Bilimingizni 5 ta asosiy savolda sinab ko'ring
                </h2>
              </div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {showSummary
                  ? `Natija: ${totalCorrect}/${CERTIFICATION_QUIZ.length}`
                  : `Savol ${currentIndex + 1} / ${CERTIFICATION_QUIZ.length}`}
              </div>
            </div>

            {showSummary ? (
              <div className="py-8 space-y-6">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Dastlabki tayyorgarlik darajasi</p>
                  <p className="mt-1 font-mono text-4xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {Math.round((totalCorrect / CERTIFICATION_QUIZ.length) * 100)}%
                  </p>
                  <p className="mt-2 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {totalCorrect >= 4
                      ? "Ajoyib boshlanish! Siz O'zbekiston turizm qonunchiligi va Namangan tarixiy obyektlari bo'yicha asosiy talablarni yaxshi bilasiz. Akademiyada og'zaki nutq va xorijiy til amaliyotini kuchaytirish tavsiya etiladi."
                      : "Sizda umumiy tushuncha bor, biroq davlat sertifikatlash testlaridan muvaffaqiyatli o'tish uchun Axsikent, Namangan tarixi va 2026 Yagona ekskursiya matnlari modulini o'qish tavsiya etiladi."}
                  </p>
                </div>

                <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-5">
                  {CERTIFICATION_QUIZ.map((q, idx) => {
                    const userPick = selectedAnswers[q.id];
                    const ok = userPick === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-4 py-2 text-sm border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                      >
                        <span className="text-slate-700 dark:text-slate-300 truncate">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                            0{idx + 1}.
                          </span>
                          {q.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                            ok ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'
                          }`}
                        >
                          {ok ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>To'g'ri</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" />
                              <span>Qayta ko'rish</span>
                            </>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white rounded-md transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Testni qayta boshlash</span>
                  </button>
                  <a
                    href="#ariza"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors"
                  >
                    <span>Tayyorlov kursiga yozilish</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="pt-6 space-y-6">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{activeQuestion.category}</p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {activeQuestion.question}
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {activeQuestion.options.map((option, idx) => {
                    const isPicked = selectedOption === idx;
                    const isRightOption = idx === activeQuestion.correctIndex;

                    let buttonStyle =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800';
                    if (isAnswered) {
                      if (isRightOption) {
                        buttonStyle = 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200';
                      } else if (isPicked) {
                        buttonStyle = 'border-red-500 dark:border-red-500 bg-red-50/70 dark:bg-red-950/50 text-red-950 dark:text-red-200';
                      } else {
                        buttonStyle = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-400 dark:text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3 text-sm border rounded-md transition-colors duration-150 flex items-start justify-between gap-3 ${buttonStyle} ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span>
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2.5">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {option}
                        </span>
                        {isAnswered && isRightOption && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {isAnswered && isPicked && !isRightOption && (
                          <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="p-4 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-2">
                    <p
                      className={`text-xs font-semibold ${
                        isCorrect ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'
                      }`}
                    >
                      {isCorrect ? "To'g'ri javob" : "Izoh bilan tanishing"}
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeQuestion.explanation}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Javob berilgan: {totalAnswered}/{CERTIFICATION_QUIZ.length}
                  </span>
                  <button
                    type="button"
                    disabled={!isAnswered}
                    onClick={handleNext}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                      isAnswered
                        ? 'bg-slate-900 text-white hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {currentIndex < CERTIFICATION_QUIZ.length - 1
                        ? 'Keyingi savol'
                        : "Natijani ko'rish"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Uzbekistan & Namangan Tourism Gap Statistics */}
          <div id="statistika" className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-400">Hududiy Turizm Tahlili</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
                Nima uchun aynan NamDUda Gidlar Akademiyasi ochildi?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                O'zbekistonda xorijiy sayyohlar oqimi 10 milliondan oshgan, Namangan esa bir
                yilning o'zida 1,5 million xorijiy va 5 million mahalliy sayyohni qabul
                qilayotgan bir paytda, sertifikatlangan gidlarning 82 foizi hanuz poytaxt va
                markaziy shaharlarda jamlangan.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Sertifikatlangan gidlarning hududiy taqsimoti</span>
                <span className="font-mono tabular-nums">100%</span>
              </div>

              <div className="space-y-4">
                {GUIDE_DISTRIBUTION_STATS.map((item) => (
                  <div key={item.region} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span
                        className={
                          item.highlight
                            ? 'font-semibold text-blue-900 dark:text-blue-400'
                            : 'font-medium text-slate-800 dark:text-slate-200'
                        }
                      >
                        {item.region}
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {item.sharePercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-sm overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          item.highlight ? 'bg-blue-700 dark:bg-blue-500' : 'bg-slate-800 dark:bg-slate-500'
                        }`}
                        style={{ width: `${item.sharePercent}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">2026-yilgi davlat talablari</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Akademiya tinglovchilari <span className="font-medium text-slate-900 dark:text-slate-100">Yagona
                ekskursiya matnlari</span> asosida tayyorlanadi hamda bitiruvchilar Turizm
                qo'mitasining rasmiy <span className="font-medium text-slate-900 dark:text-slate-100">elektron
                gidlar reyestri</span> va ID-karta olish imtihoniga to'liq tayyor holatda
                chiqadi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
