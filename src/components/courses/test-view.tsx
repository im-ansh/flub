"use client";

import { type CourseTest, type TestQuestion } from "@/store/app-store";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";

export function TestView({ test, onBack }: { test: CourseTest; onBack: () => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (qIdx: number, oIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < test.questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }
    setSubmitted(true);
  };

  const score = test.questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      <div className="h-14 border-b border-border flex items-center px-5 shrink-0 gap-3">
        <button onClick={onBack} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="font-semibold text-sm text-foreground truncate">Test: {test.title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        <div className="max-w-2xl mx-auto space-y-8">
          {submitted && (
            <div className="p-4 rounded-lg bg-muted text-center border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-1">Results</h3>
              <p className="text-sm text-muted-foreground">
                You scored <span className="font-bold text-foreground">{score}</span> out of {test.questions.length} ({(score / test.questions.length) * 100}%)
              </p>
            </div>
          )}

          {test.questions.map((q, qIdx) => (
            <div key={qIdx} className="space-y-3">
              <h4 className="text-sm font-medium text-foreground">
                {qIdx + 1}. {q.question}
              </h4>
              <div className="space-y-1.5">
                {q.options.map((opt, oIdx) => {
                  const isSelected = answers[qIdx] === oIdx;
                  const isCorrect = q.correctIndex === oIdx;
                  
                  let optionClass = "border-border text-foreground hover:bg-accent/50";
                  if (submitted) {
                    if (isCorrect) optionClass = "bg-emerald-50 border-emerald-200 text-emerald-800";
                    else if (isSelected && !isCorrect) optionClass = "bg-red-50 border-red-200 text-red-800";
                    else optionClass = "opacity-50 border-border";
                  } else if (isSelected) {
                    optionClass = "border-foreground bg-accent";
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleSelect(qIdx, oIdx)}
                      disabled={submitted}
                      className={`w-full text-left p-3 rounded-md border transition-colors flex items-center gap-3 ${optionClass}`}
                    >
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${submitted && isCorrect ? "border-emerald-500 bg-emerald-500 text-white" : submitted && isSelected && !isCorrect ? "border-red-500 bg-red-500 text-white" : isSelected ? "border-foreground bg-foreground" : "border-muted-foreground"}`}>
                        {submitted && isCorrect && <CheckCircle className="w-3 h-3" />}
                        {submitted && isSelected && !isCorrect && <XCircle className="w-3 h-3" />}
                      </div>
                      <span className="text-xs">{opt}</span>
                    </button>
                  );
                })}
              </div>
              
              {submitted && (
                <div className={`p-3 rounded-md text-xs mt-2 ${answers[qIdx] === q.correctIndex ? "bg-emerald-50/50 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                  <span className="font-semibold block mb-0.5">Explanation:</span>
                  {q.explanation || "No explanation provided."}
                </div>
              )}
            </div>
          ))}

          {!submitted && (
            <button
              onClick={handleSubmit}
              className="w-full py-2.5 rounded-md text-sm font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Submit Answers
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
