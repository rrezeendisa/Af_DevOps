import type { NomeFoto } from '@/components/arte/fotos'
import { temaDaCategoria, type TemaVisual } from '@/components/arte/temas'
import type { Curso } from '@/features/cursos/api'
import { capaDoCurso } from '@/features/cursos/capas'
import { normalizarBusca } from '@/lib/formatacao'
import { ROTULO_NIVEL_COMPETENCIA, type NivelCompetencia } from './api'

/**
 * Título de cada documento de `ai-service/knowledge/courses`, pelo código documental. A orientação
 * devolve só os códigos; um teste confere esta tabela com os arquivos do acervo.
 */
export const TITULOS_DO_ACERVO: Readonly<Record<string, string>> = {
  'CURSO-001': 'Introdução à lógica de programação',
  'CURSO-002': 'Resolução estruturada de problemas',
  'CURSO-003': 'Pensamento computacional aplicado',
  'CURSO-004': 'Comunicação profissional no trabalho',
  'CURSO-005': 'Comunicação assertiva e colaboração',
  'CURSO-006': 'Apresentações e facilitação de equipes',
  'CURSO-007': 'Fundamentos de tecnologia para o trabalho',
  'CURSO-008': 'Segurança da informação no cotidiano',
  'CURSO-009': 'Fundamentos de desenvolvimento de software',
  'CURSO-010': 'Git e GitHub',
  'CURSO-011': 'Escrita profissional',
  'CURSO-012': 'Tomada de decisão baseada em dados',
}

/**
 * Curso do catálogo com o mesmo título (sem diferenciar maiúsculas e acentos). Sem aproximação: título
 * diferente ou repetido no catálogo não corresponde. O código documental não é o id do catálogo.
 */
export function cursoDoCatalogo(titulo: string, catalogo: readonly Curso[]): Curso | undefined {
  const procurado = normalizarBusca(titulo)
  const iguais = catalogo.filter((curso) => normalizarBusca(curso.nome) === procurado)
  return iguais.length === 1 ? iguais[0] : undefined
}

/** Fotos para cursos sem correspondência, com o enquadramento da miniatura. */
const FOTOS: Record<TemaVisual, { foto: NomeFoto; enquadre: string }> = {
  tecnologia: { foto: 'area-tecnologia', enquadre: 'object-[42%_20%]' },
  seguranca: { foto: 'capa-seguranca', enquadre: 'object-[70%_30%]' },
  comunicacao: { foto: 'area-comunicacao', enquadre: 'object-[76%_20%]' },
  logica: { foto: 'area-logica', enquadre: 'object-[74%_15%]' },
  generico: { foto: 'experiencia-estudo', enquadre: 'object-[30%_20%]' },
}

/** Capa real quando há curso correspondente; senão, foto temática escolhida pelo título. */
export function capaSugerida(titulo: string, curso: Curso | undefined): { foto: NomeFoto; enquadre: string } {
  return curso ? capaDoCurso(curso) : FOTOS[temaDaCategoria(titulo)]
}

/** Troca só o código do nível (ex.: `INTERMEDIARIO`) pelo rótulo; o restante da resposta não muda. */
export function comNivelPorExtenso(texto: string): string {
  return texto.replace(/\b(INICIANTE|INTERMEDIARIO|AVANCADO)\b/g, (nivel) => ROTULO_NIVEL_COMPETENCIA[nivel as NivelCompetencia])
}
