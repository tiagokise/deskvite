/**
 * Conteúdo do portfólio — edite aqui.
 *
 * - Troque os textos e marque `exemplo: false` em cada item quando ele for real.
 *   Enquanto houver algo com `exemplo: true`, o site publicado mostra uma faixa de
 *   aviso no topo e o `vite build` lista no terminal o que falta.
 * - Arquivos ficam em `public/` e são referenciados a partir da raiz ("/foto.jpg").
 *   Imagens de projeto: `public/projetos/`, até ~200 KB, 1200×750 (16:10), WebP ou JPG.
 * - WhatsApp (opcional): só dígitos com DDI e DDD, ex. "5511999999999".
 *   Sem WhatsApp, o botão não aparece.
 *
 * Este arquivo também é lido pelo `vite.config.ts` (meta tags): não importe nada do navegador aqui.
 */

export type Contatos = { email: string; linkedin: string; github: string; whatsapp?: string }

export type Perfil = {
  nome: string
  cargo: string
  resumo: string
  disponibilidade?: string
  foto: string
  tecnologias: string[]
  localizacao?: string
  curriculo: string
  contatos: Contatos
  exemplo: boolean
}

export type Projeto = {
  id: string
  titulo: string
  resumo: string
  problema: string
  destaques: string[]
  tecnologias: string[]
  imagem: string
  links: { online?: string; codigo?: string }
  exemplo: boolean
}

export type Site = { url: string; titulo: string; descricao: string; exemplo: boolean }

export const perfil: Perfil = {
  nome: 'Tiago Kiseliauskas',
  cargo: 'Tech Lead · Desenvolvedor Full Stack',
  resumo:
    'Uno duas carreiras: 15 anos como designer gráfico e, desde 2020, desenvolvimento full stack na Eureka Digital, hoje como Tech Lead. Transformo layouts em produtos que funcionam de verdade, com interfaces cuidadas no front e APIs sólidas no back. Também trabalho com experiências em realidade virtual e aumentada (A-Frame).',
  disponibilidade: 'Aberto a presencial, híbrido ou remoto',
  localizacao: 'São Paulo',
  tecnologias: ['React', 'Next.js', 'Node.js', 'TypeScript', 'A-Frame', 'VR/AR'],
  foto: '/foto.jpg',
  curriculo: '/curriculo.pdf',
  contatos: {
    email: 'seu-email@exemplo.com',
    linkedin: 'https://www.linkedin.com/in/tiago-k-883271147/',
    github: 'https://github.com/tiagokise',
  },
  exemplo: true,
}

// A ordem do array é a ordem de exibição.
export const projetos: Projeto[] = [
  {
    id: 'pixday',
    titulo: 'PixDay — Controle de Mesada',
    resumo: 'App para pais e filhos acompanharem a mesada. (texto de exemplo)',
    problema: 'Descreva aqui o problema que o PixDay resolve e para quem. (texto de exemplo)',
    destaques: ['Destaque 1 (exemplo)', 'Destaque 2 (exemplo)', 'Destaque 3 (exemplo)'],
    tecnologias: ['React', 'Next.js'],
    imagem: '/projetos/pixday.jpg',
    links: { online: 'https://pixday.vercel.app' },
    exemplo: true,
  },
  {
    id: 'eureka',
    titulo: 'Plataforma Eureka Digital',
    resumo: 'Plataforma educacional com planos de aula, trilhas e IA para educadores. (texto de exemplo)',
    problema: 'Descreva aqui o que você construiu na plataforma e o impacto. (texto de exemplo)',
    destaques: ['Destaque 1 (exemplo)', 'Destaque 2 (exemplo)', 'Destaque 3 (exemplo)'],
    tecnologias: ['React', 'Next.js', 'Node.js'],
    imagem: '/projetos/eureka.jpg',
    links: { online: 'https://www.eurekadigital.app' },
    exemplo: true,
  },
  {
    id: 'tkdesktop',
    titulo: 'TK Desktop',
    resumo: 'Este portfólio: um desktop no navegador, com janelas, relógio e um editor de pintura. (texto de exemplo)',
    problema: 'Descreva aqui por que você criou o TK Desktop. (texto de exemplo)',
    destaques: ['Editor de pintura com Fabric.js', 'Interface inspirada em sistema operacional', 'Layout adaptado ao celular'],
    tecnologias: ['React', 'TypeScript', 'Vite', 'MUI', 'Fabric.js'],
    imagem: '/projetos/tkdesktop.jpg',
    links: { online: 'https://deskvite-gold.vercel.app', codigo: 'https://github.com/tiagokise/deskvite' },
    exemplo: true,
  },
]

export const site: Site = {
  url: 'https://deskvite-gold.vercel.app',
  titulo: 'Tiago Kiseliauskas — Tech Lead · Full Stack',
  descricao: 'Uno duas carreiras: 15 anos como designer gráfico e, desde 2020, desenvolvimento full stack na Eureka Digital, hoje como Tech Lead.',
  exemplo: true,
}
