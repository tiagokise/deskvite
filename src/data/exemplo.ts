import type { Perfil, Projeto, Site } from './perfil'

/** Labels of every content item still marked as placeholder (`exemplo: true`). */
export function listExemplos(p: Perfil, ps: Projeto[], s: Site): string[] {
  return [
    ...(p.exemplo ? ['perfil'] : []),
    ...ps.filter((x) => x.exemplo).map((x) => `projeto ${x.id}`),
    ...(s.exemplo ? ['site'] : []),
  ]
}
