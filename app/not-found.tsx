import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1100px] items-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="sheet relative w-full overflow-hidden border border-white/70 p-8 sm:p-12">
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[url('/ilustracoes/pesquisa.webp')] bg-cover bg-center opacity-35" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#FFFDF8_0%,#FFFDF8_55%,rgba(255,253,248,0.72)_80%,rgba(255,253,248,0.35)_100%)]" />
        <div className="relative max-w-xl">
          <p className="eyebrow">Erro 404</p>
          <p className="metric-number mt-3 text-6xl font-bold leading-none tracking-[-0.04em] text-rubber sm:text-7xl">
            404
          </p>
          <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Esta página não foi encontrada
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-ink/58">
            O endereço pode estar incompleto ou o registro não existe na base atual. Volte ao
            painel para consultar os indicadores ou use a pesquisa para localizar um beneficiário
            pelo nome ou CPF.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-rubber px-5 text-sm font-semibold text-paper shadow-sm transition hover:bg-rubber-dark"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao painel
            </Link>
            <Link
              href="/pesquisa"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-paper px-5 text-sm font-semibold text-ink shadow-sm transition hover:border-rubber hover:text-rubber"
            >
              <Search className="h-4 w-4" />
              Pesquisar beneficiários
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
