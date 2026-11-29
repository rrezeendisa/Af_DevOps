import { ChartNoAxesColumn, GraduationCap, RefreshCw, SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { Foto } from '@/components/arte/Foto'
import { EstadoCarregando } from '@/components/feedback/EstadoCarregando'
import { EstadoVazio } from '@/components/feedback/EstadoVazio'
import { MensagemErro } from '@/components/feedback/MensagemErro'
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Button } from '@/components/ui/button'
import { ExigeConsentimento } from '@/features/consentimento/ExigeConsentimento'
import { useCursos } from '@/features/cursos/api'
import { COMPETENCIAS, ROTULO_NIVEL_COMPETENCIA, type Recomendacoes as Resultado } from './api'
import { useJornada } from './contextoJornada'
import { capaSugerida, cursoDoCatalogo } from './cursosSugeridos'

/** Cartões com nome e justificativa. Os códigos e as fontes continuam na resposta da API, fora da tela. */
function ListaRecomendada({ itens }: { itens: Resultado['recomendacoes'] }) {
  // Sem catálogo (carregando ou com falha), os cartões aparecem sem capa própria e sem link.
  const catalogo = useCursos()
  const sugeridos = itens.map((item) => ({ ...item, curso: cursoDoCatalogo(item.nome, catalogo.data ?? []) }))

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Recomendações geradas com base na sua avaliação e nos materiais de aprendizagem da Evolia.
      </p>
      <ul className="grid gap-4" aria-label="Cursos recomendados">
        {sugeridos.map(({ cursoId, nome, justificativa, curso }, indice) => {
          const capa = capaSugerida(nome, curso)
          return (
            <li key={`${cursoId}-${indice}`}>
              <article className="grid overflow-hidden rounded-3xl border border-border bg-surface shadow-baixa sm:grid-cols-[13rem_minmax(0,1fr)]">
                <div className="relative aspect-[16/9] bg-lavagem-lilas sm:aspect-auto sm:min-h-44">
                  <div className="absolute inset-0">
                    <Foto nome={capa.foto} alt="" largura={640} altura={480} fallback={null} className={capa.enquadre} />
                  </div>
                </div>
                <div className="grid content-center gap-2.5 p-5 sm:px-6">
                  <h2 className="text-xl leading-snug font-semibold">{nome}</h2>
                  <p className="text-sm whitespace-pre-line text-muted-foreground">{justificativa}</p>
                  {curso && (
                    <Button asChild variant="secondary" className="justify-self-start rounded-xl">
                      <Link to={`/cursos/${curso.id}`} aria-label={`Ver detalhes do curso: ${nome}`}>
                        Ver detalhes do curso
                      </Link>
                    </Button>
                  )}
                </div>
              </article>
            </li>
          )
        })}
      </ul>
      {catalogo.isSuccess && sugeridos.some(({ curso }) => !curso) && (
        <p className="text-xs text-muted-foreground">Cursos sem o botão de detalhes ainda não estão no catálogo.</p>
      )}
    </>
  )
}

function Recomendacoes() {
  const { notas, classificacao, recomendacoes, pendente, falha, recomendar } = useJornada()

  if (!classificacao) {
    return (
      <EstadoVazio
        icone={GraduationCap}
        titulo="Faça a avaliação primeiro"
        descricao="As recomendações usam as notas e o nível estimado na avaliação desta sessão."
        acao={
          <Button asChild variant="secondary">
            <Link to="/competencias">Fazer a avaliação</Link>
          </Button>
        }
      />
    )
  }

  return (
    <div className="grid gap-4">
      <section aria-label="Base das recomendações" className="fundo-resultado flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-baixa sm:px-5">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lavagem-lilas text-brand-detail">
          <ChartNoAxesColumn className="size-5" />
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
          <p className="font-semibold">Sua avaliação desta sessão</p>
          <p className="text-muted-foreground">
            {COMPETENCIAS.map(({ campo, rotulo }) => `${rotulo} ${notas[campo] ?? '–'}`).join(' · ')} · Nível estimado{' '}
            {ROTULO_NIVEL_COMPETENCIA[classificacao.nivel]}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="ghost" className="h-10 rounded-xl">
            <Link to="/competencias">Alterar avaliação</Link>
          </Button>
          <Button className="h-10 rounded-xl" onClick={() => void recomendar()} disabled={pendente.recomendacoes}>
            <RefreshCw aria-hidden="true" />
            {pendente.recomendacoes ? 'Gerando…' : recomendacoes ? 'Gerar novamente' : 'Gerar recomendações'}
          </Button>
        </div>
      </section>

      {falha.recomendacoes && <MensagemErro titulo="Não foi possível gerar as recomendações">{falha.recomendacoes}</MensagemErro>}

      {pendente.recomendacoes ? (
        <EstadoCarregando texto="Buscando cursos para você…" />
      ) : recomendacoes ? (
        <div className="grid gap-4" aria-live="polite">
          {recomendacoes.recomendacoes.length === 0 ? (
            <EstadoVazio icone={SearchX} titulo="Nenhum curso compatível" descricao="Não encontramos cursos compatíveis com a sua avaliação." />
          ) : (
            <ListaRecomendada itens={recomendacoes.recomendacoes} />
          )}
        </div>
      ) : null}
    </div>
  )
}

export default function PaginaRecomendacoes() {
  return (
    <div className="grid max-w-4xl gap-6 pt-2">
      <CabecalhoPagina titulo="Recomendações para você" descricao="Cursos sugeridos com base na sua avaliação." />
      <ExigeConsentimento>
        <Recomendacoes />
      </ExigeConsentimento>
    </div>
  )
}
