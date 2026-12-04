import Link from 'next/link'
import { Heart } from 'lucide-react'

export default function AuthErrorPage() {
  return <main className="grid min-h-dvh place-items-center px-5 py-10">
    <section className="w-full max-w-md border-y border-border py-12 text-center" aria-labelledby="auth-error-title">
      <Heart className="mx-auto size-5 fill-primary text-primary" aria-hidden="true" />
      <h1 id="auth-error-title" className="mt-5 font-serif text-4xl text-foreground">Este link já não está ativo.</h1>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">Peça um novo e-mail de confirmação e tente outra vez.</p>
      <Link href="/" className="mt-7 inline-flex min-h-11 items-center justify-center bg-primary px-5 py-3 text-sm text-primary-foreground">Voltar para entrar</Link>
    </section>
  </main>
}
