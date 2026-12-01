'use client'

import { useState, type FormEvent } from 'react'
import { Check, Lightbulb, LockKeyhole, Sparkles } from 'lucide-react'

const challenges = [
  {
    label: 'Dica 1 · difícil',
    question: 'Na exposição, o humor morava em imagens que juntam uma cena conhecida a uma legenda inesperada. Como se chama esse formato que tomou a internet?',
    placeholder: 'Que tipo de imagem era?',
    answers: ['meme', 'memes'],
    clue: 'A exposição era de memes — mas onde foi?',
  },
  {
    label: 'Dica 2 · média',
    question: 'Complete a sigla do nosso primeiro encontro: Centro Cultural Banco do Brasil. Quais quatro letras aparecem no começo de cada palavra?',
    placeholder: 'Digite a sigla',
    answers: ['ccbb'],
    clue: 'Foi no CCBB. Falta juntar mês e dia.',
  },
  {
    label: 'Dica 3 · fácil',
    question: 'Agora é só lembrar a data: primeiro, o mês em dois dígitos (10); depois, o dia (06). Escreva junto, sem barra.',
    placeholder: 'Mês + dia',
    answers: ['1006'],
    clue: 'A data do primeiro encontro no CCBB foi 10/06. Código: 1006.',
  },
]

export function PinMemoryClues() {
  const [isOpen, setIsOpen] = useState(false)
  const [completed, setCompleted] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const currentChallenge = challenges[completed]
    if (!currentChallenge) return

    const normalizedAnswer = answer.trim().toLocaleLowerCase('pt-BR')
    if (!currentChallenge.answers.includes(normalizedAnswer)) {
      setFeedback('Ainda não. Tente lembrar com calma — uma memória puxa a outra.')
      return
    }

    setCompleted((count) => count + 1)
    setAnswer('')
    setFeedback('')
  }

  const activeChallenge = challenges[completed]

  return (
    <section className="mx-auto mt-4 w-full max-w-xs text-left sm:mt-6" aria-labelledby="clues-title">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="pin-memory-clues"
        className="mx-auto flex items-center justify-center gap-2 rounded-full px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Lightbulb className="size-4 text-primary" aria-hidden="true" />
        {isOpen ? 'Fechar os desafios' : 'Precisa de uma dica?'}
      </button>

      {isOpen && (
        <div id="pin-memory-clues" className="mt-3 border border-border bg-card/70 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <h2 id="clues-title" className="font-serif text-xl text-foreground">Desafios de memória</h2>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Três charadas, da mais misteriosa à mais fácil. Cada resposta revela o próximo pedacinho.
          </p>

          <ol className="mt-4 flex items-center gap-2" aria-label={`${completed} de 3 desafios concluídos`}>
            {challenges.map((challenge, index) => (
              <li
                key={challenge.label}
                aria-label={`${challenge.label}: ${index < completed ? 'concluída' : index === completed ? 'atual' : 'bloqueada'}`}
                className={`flex h-1.5 flex-1 rounded-full ${index < completed ? 'bg-primary' : index === completed ? 'bg-primary/50' : 'bg-muted'}`}
              />
            ))}
          </ol>

          <div className="mt-4 flex flex-col gap-3">
            {challenges.slice(0, completed).map((challenge) => (
              <div key={challenge.label} className="border-l border-primary/60 pl-3">
                <p className="eyebrow">{challenge.label}</p>
                <p className="mt-1 text-xs leading-5 text-foreground">{challenge.clue}</p>
              </div>
            ))}
          </div>

          {activeChallenge ? (
            <form onSubmit={checkAnswer} className="mt-4 border-t border-border pt-4">
              <p className="eyebrow">{activeChallenge.label}</p>
              <p className="mt-2 text-sm leading-6 text-foreground">{activeChallenge.question}</p>
              <label className="sr-only" htmlFor="memory-answer">Resposta da charada</label>
              <input
                id="memory-answer"
                value={answer}
                onChange={(event) => {
                  setAnswer(event.target.value)
                  setFeedback('')
                }}
                autoComplete="off"
                placeholder={activeChallenge.placeholder}
                aria-describedby={feedback ? 'memory-feedback' : undefined}
                className="form-control mt-3 text-sm"
              />
              <button
                type="submit"
                disabled={!answer.trim()}
                className="mt-3 inline-flex items-center gap-2 bg-secondary px-4 py-2 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {completed === challenges.length - 1 ? 'Revelar a última dica' : 'Conferir resposta'}
                <Check className="size-3.5" aria-hidden="true" />
              </button>
              {feedback && (
                <p id="memory-feedback" role="status" aria-live="polite" className="mt-2 text-xs leading-5 text-muted-foreground">
                  {feedback}
                </p>
              )}
            </form>
          ) : (
            <div className="mt-4 border-t border-border pt-4" role="status" aria-live="polite">
              <p className="eyebrow">Todas as lembranças encontradas</p>
              <p className="mt-2 text-sm leading-6 text-foreground">Agora é só digitar esse código no campo acima para abrir o álbum.</p>
            </div>
          )}

          {completed < challenges.length && (
            <p className="mt-4 flex items-center gap-2 text-[0.68rem] leading-5 text-muted-foreground">
              <LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />
              As próximas dicas aparecem quando você resolver esta charada.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
