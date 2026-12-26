import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { perfil, projetos, site, jogos } from './perfil'
import type { Perfil, Projeto, Site } from './perfil'
import { listExemplos } from './exemplo'

const publicFile = (p: string) => fs.existsSync(path.join(process.cwd(), 'public', p))

describe('dados do perfil', () => {
  it('ids de projeto são únicos', () => {
    const ids = projetos.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('e-mail tem formato válido', () => {
    expect(perfil.contatos.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  })

  it('a janela Jogos tem 7 jogos, todos com link para jogar', () => {
    expect(jogos.map((j) => j.id)).toEqual(['colheita', 'tiro-ao-alvo', 'canhao', 'goleiro', 'robo-laser', 'rebatedor', 'joquempo'])
    for (const j of jogos) expect(j.links.online, j.id).toBeTruthy()
  })

  it('links são https', () => {
    const links = [
      perfil.contatos.linkedin,
      perfil.contatos.github,
      site.url,
      ...projetos.flatMap((p) => [p.links.online, p.links.codigo]).filter((l): l is string => !!l),
    ]
    for (const l of links) expect(l).toMatch(/^https:\/\//)
  })

  it('telefone, se presente, só tem dígitos com DDI', () => {
    if (perfil.contatos.telefone !== undefined) expect(perfil.contatos.telefone).toMatch(/^55\d{10,11}$/)
  })
  it('whatsapp, se presente, só tem dígitos', () => {
    if (perfil.contatos.whatsapp !== undefined) expect(perfil.contatos.whatsapp).toMatch(/^\d{12,13}$/)
  })

  it('arquivos existem em public/', () => {
    const files = [perfil.foto, perfil.curriculo, ...projetos.map((p) => p.imagem)]
    for (const f of files) {
      expect(f.startsWith('/'), f).toBe(true)
      expect(publicFile(f), f).toBe(true)
    }
  })

  it('ao menos 1 projeto', () => {
    expect(projetos.length).toBeGreaterThan(0)
  })
})

describe('listExemplos', () => {
  const p: Perfil = { ...perfil, exemplo: true }
  const proj = (id: string, exemplo: boolean): Projeto => ({ ...projetos[0], id, exemplo })
  const s: Site = { ...site, exemplo: false }

  it('lista o que é exemplo', () => {
    expect(listExemplos(p, [proj('x', true), proj('y', false)], s)).toEqual(['perfil', 'projeto x'])
  })

  it('vazio quando nada é exemplo', () => {
    expect(listExemplos({ ...p, exemplo: false }, [proj('y', false)], s)).toEqual([])
  })

  it('inclui site', () => {
    expect(listExemplos({ ...p, exemplo: false }, [], { ...s, exemplo: true })).toEqual(['site'])
  })
})
