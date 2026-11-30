"use client"

import { useEffect, useState } from "react"
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { demoQuizzes } from "@/lib/learning/data"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "omnify.learning.quiz-scores.v1"

export function QuizzesTool() {
  const [selectedId, setSelectedId] = useState(demoQuizzes[0].id)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [bestScores, setBestScores] = useState<Record<string, number>>({})

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) setBestScores(JSON.parse(saved) as Record<string, number>)
    } catch {
      // Ignora error de almacenamiento.
    }
  }, [])

  const activeQuiz =
    demoQuizzes.find((item) => item.id === selectedId) ?? demoQuizzes[0]
  const currentQuestion = activeQuiz.questions[questionIndex]

  function resetQuiz(nextQuizId = activeQuiz.id) {
    setSelectedId(nextQuizId)
    setQuestionIndex(0)
    setSelectedOption(null)
    setScore(0)
    setFinished(false)
  }

  function chooseOption(optionIdx: number) {
    if (selectedOption !== null) return
    setSelectedOption(optionIdx)
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1)
    }
  }

  function handleNext() {
    if (questionIndex + 1 < activeQuiz.questions.length) {
      setQuestionIndex((prev) => prev + 1)
      setSelectedOption(null)
      return
    }

    const finalPct = Math.round((score / activeQuiz.questions.length) * 100)
    setFinished(true)
    setBestScores((prev) => {
      const best = Math.max(prev[activeQuiz.id] ?? 0, finalPct)
      const next = { ...prev, [activeQuiz.id]: best }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignora error de almacenamiento.
      }
      return next
    })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.5fr)]">
      <div className="space-y-2.5">
        {demoQuizzes.map((quiz) => {
          const isSelected = quiz.id === activeQuiz.id
          const best = bestScores[quiz.id]
          return (
            <button
              key={quiz.id}
              type="button"
              onClick={() => resetQuiz(quiz.id)}
              className="block w-full text-left"
            >
              <GlassPanel
                className={cn(
                  "space-y-2 p-4 transition-colors",
                  isSelected
                    ? "border-amber-500/45 bg-amber-500/10"
                    : "hover:border-foreground/20"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {quiz.category}
                  </Badge>
                  {best !== undefined && (
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      Mejor: {best}%
                    </Badge>
                  )}
                </div>
                <h3 className="text-sm font-semibold">{quiz.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {quiz.questions.length} preguntas · {quiz.level}
                </p>
              </GlassPanel>
            </button>
          )
        })}
      </div>

      <GlassPanel className="p-5 sm:p-6">
        {finished ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500 to-orange-500 text-white shadow-lg">
              <Trophy className="size-7" />
            </span>
            <h2 className="text-2xl font-semibold">Cuestionario completado</h2>
            <p className="text-sm text-muted-foreground">
              Obtuviste{" "}
              <strong className="text-foreground">
                {score} de {activeQuiz.questions.length}
              </strong>{" "}
              respuestas correctas (
              {Math.round((score / activeQuiz.questions.length) * 100)}%).
            </p>
            <Button
              type="button"
              onClick={() => resetQuiz(activeQuiz.id)}
              className="gap-1.5"
            >
              <RotateCcw className="size-4" />
              Intentar de nuevo
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Pregunta {questionIndex + 1} de {activeQuiz.questions.length}
              </span>
              <span className="font-mono">Aciertos: {score}</span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-amber-500 to-orange-500 transition-all"
                style={{
                  width: `${((questionIndex + (selectedOption !== null ? 1 : 0)) / activeQuiz.questions.length) * 100}%`,
                }}
              />
            </div>

            <h2 className="text-lg font-semibold leading-snug">
              {currentQuestion.prompt}
            </h2>

            <div className="space-y-2.5">
              {currentQuestion.options.map((option, idx) => {
                const answered = selectedOption !== null
                const isPicked = selectedOption === idx
                const isCorrect = idx === currentQuestion.correctIndex

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    onClick={() => chooseOption(idx)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                      !answered
                        ? "border-foreground/15 bg-foreground/[0.02] hover:border-amber-500/45 hover:bg-amber-500/5"
                        : isCorrect
                          ? "border-emerald-500/50 bg-emerald-500/15 text-foreground"
                          : isPicked
                            ? "border-destructive/50 bg-destructive/15 text-destructive"
                            : "border-foreground/10 opacity-50"
                    )}
                  >
                    <span>{option}</span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                    )}
                    {answered && isPicked && !isCorrect && (
                      <XCircle className="size-4 shrink-0 text-destructive" />
                    )}
                  </button>
                )
              })}
            </div>

            {selectedOption !== null && (
              <div className="space-y-4">
                <p className="rounded-xl border border-foreground/10 bg-foreground/[0.03] p-3.5 text-xs text-muted-foreground">
                  <strong className="text-foreground">Explicación:</strong>{" "}
                  {currentQuestion.explanation}
                </p>
                <div className="flex justify-end">
                  <Button type="button" onClick={handleNext} className="gap-1.5">
                    {questionIndex + 1 < activeQuiz.questions.length
                      ? "Siguiente pregunta"
                      : "Ver resultado"}
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </GlassPanel>
    </div>
  )
}
