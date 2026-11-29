import { describe, expect, it } from 'vitest'
import { comNivelPorExtenso, cursoDoCatalogo, TITULOS_DO_ACERVO } from './cursosSugeridos'

const ACERVO = import.meta.glob<string>('../../../../ai-service/knowledge/courses/*.md', { query: '?raw', import: 'default', eager: true })

const curso = (id: number, nome: string) => ({
  id, nome, descricao: 'x', cargaHoraria: 8, categoria: 'Tecnologia', nivel: 'BASICO' as const, criadoEm: '2026-11-27T12:00:00Z',
})

describe('cursos sugeridos', () => {
  it('a tabela de títulos é a mesma dos documentos do acervo', () => {
    const documentos = Object.fromEntries(
      Object.values(ACERVO).map((conteudo) => [/^- ID:\s*(.+)$/m.exec(conteudo)![1]!.trim(), /^#\s+(.+)$/m.exec(conteudo)![1]!.trim()]),
    )
    expect(TITULOS_DO_ACERVO).toEqual(documentos)
  })

  it('só corresponde com título igual e único', () => {
    const catalogo = [curso(9, 'Git e GitHub'), curso(10, 'Comunicação assertiva'), curso(11, 'Repetido'), curso(12, 'repetido')]
    expect(cursoDoCatalogo('git e github', catalogo)?.id).toBe(9)
    expect(cursoDoCatalogo('Comunicação assertiva e colaboração', catalogo)).toBeUndefined()
    expect(cursoDoCatalogo('Repetido', catalogo)).toBeUndefined()
  })

  it('escreve o nível por extenso sem alterar o restante', () => {
    expect(comNivelPorExtenso('A classificação é INTERMEDIARIO. Recomendam: Git.')).toBe('A classificação é Intermediário. Recomendam: Git.')
    expect(comNivelPorExtenso('AVANCADO e INICIANTE; iniciante')).toBe('Avançado e Iniciante; iniciante')
  })
})
