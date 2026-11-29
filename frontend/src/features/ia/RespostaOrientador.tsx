import { Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { BadgeStatus } from '@/components/feedback/BadgeStatus'
import { MascoteEvolia } from '@/components/marca/MascoteEvolia'
import { useCursos } from '@/features/cursos/api'
import type { Orientacao } from './api'
import { comNivelPorExtenso, cursoDoCatalogo, TITULOS_DO_ACERVO } from './cursosSugeridos'

/** Pergunta do colaborador, alinhada à direita. */
export function Pergunta({ texto }: { texto: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-3xl rounded-br-md bg-selected px-5 py-3 text-base whitespace-pre-line text-foreground">
        <span className="sr-only">Sua pergunta: </span>
        {texto}
      </p>
    </div>
  )
}

const TITULO = 'font-sans text-sm font-semibold'

/**
 * Nomes dos cursos citados, a partir dos códigos documentais da resposta. Código desconhecido é
 * omitido; sem nenhum nome, a seção não aparece (a orientação principal já os cita).
 */
function CursosSugeridos({ codigos }: { codigos: readonly string[] }) {
  const catalogo = useCursos()
  const titulos = [...new Set(codigos.flatMap((codigo) => TITULOS_DO_ACERVO[codigo] ?? []))]
  if (titulos.length === 0) return null

  return (
    <section aria-labelledby="titulo-cursos" className="grid gap-2">
      <h2 id="titulo-cursos" className={TITULO}>
        Cursos recomendados
      </h2>
      <ul className="grid gap-2">
        {titulos.map((titulo) => {
          const curso = cursoDoCatalogo(titulo, catalogo.data ?? [])
          return (
            <li key={titulo} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-3 text-sm">
              <span className="font-medium">{titulo}</span>
              {curso && (
                <Link to={`/cursos/${curso.id}`} aria-label={`Ver detalhes do curso: ${titulo}`} className="rounded-sm font-medium text-brand-detail underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                  Ver detalhes do curso
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Resposta da IA. Tudo é texto: o React escapa o conteúdo e nada é interpretado como HTML. */
export function Resposta({ resposta }: { resposta: Orientacao }) {
  return (
    <section aria-labelledby="titulo-orientacao" className="flex items-start gap-3">
      <MascoteEvolia decorativo flutuar={false} className="mt-1 w-10 shrink-0 sm:w-14" />
      <div className="grid min-w-0 flex-1 gap-5">
        <div className="grid gap-2">
          <h2 id="titulo-orientacao" className="sr-only">
            Orientação
          </h2>
          <p className="text-base leading-relaxed whitespace-pre-line">{comNivelPorExtenso(resposta.orientacao)}</p>
        </div>

        <section aria-labelledby="titulo-proximos" className="grid gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="titulo-proximos" className={TITULO}>
              Próximos passos sugeridos
            </h2>
            {resposta.proximosPassos && (
              <BadgeStatus tom="rosa" icone={Sparkles}>
                Gerado por IA
              </BadgeStatus>
            )}
          </div>
          {resposta.proximosPassos ? (
            <ol className="grid gap-2">
              {resposta.proximosPassos.map((passo, indice) => (
                <li key={indice} className="flex items-baseline gap-3 text-sm [counter-increment:passo] before:flex before:size-6 before:shrink-0 before:items-center before:justify-center before:rounded-full before:bg-lavagem-lilas before:text-xs before:font-semibold before:content-[counter(passo)]">
                  {passo}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              Próximos passos complementares não estão disponíveis agora. A orientação acima continua válida.
            </p>
          )}
        </section>

        <CursosSugeridos codigos={resposta.cursosRecomendados} />
      </div>
    </section>
  )
}
