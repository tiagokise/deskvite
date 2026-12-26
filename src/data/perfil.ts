/**
 * Conteúdo do portfólio — edite aqui.
 *
 * - Troque os textos e marque `exemplo: false` em cada item quando ele for real.
 *   Enquanto houver algo com `exemplo: true`, o site publicado mostra uma faixa de
 *   aviso no topo e o `vite build` lista no terminal o que falta.
 * - Arquivos ficam em `public/` e são referenciados a partir da raiz ("/foto.jpg").
 *   Imagens de projeto: `public/projetos/`, até ~200 KB, 1200×750 (16:10), WebP ou JPG.
 * - Telefone e WhatsApp (opcionais): só dígitos com DDI e DDD, ex. "5511999999999".
 *   Sem o campo preenchido, o botão correspondente não aparece.
 *
 * Este arquivo também é lido pelo `vite.config.ts` (meta tags): não importe nada do navegador aqui.
 */

export type Contatos = { email: string; telefone?: string; linkedin: string; github: string; whatsapp?: string }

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
  localizacao: 'São Paulo',
  tecnologias: ['React', 'Next.js', 'Node.js', 'TypeScript', 'A-Frame', 'VR/AR'],
  foto: '/foto.jpg',
  curriculo: '/curriculo.pdf',
  contatos: {
    email: 'tiago.kise@hotmail.com',
    telefone: '5511986166687',
    linkedin: 'https://www.linkedin.com/in/tiago-k-883271147/',
    github: 'https://github.com/tiagokise',
    whatsapp: '5511986166687',
  },
  exemplo: false,
}

// A ordem do array é a ordem de exibição.
// Textos escritos a partir do que cada site mostra.
export const projetos: Projeto[] = [
  {
    id: 'thialabs',
    titulo: 'Thia Labs',
    resumo: 'Loja de personalizados sob encomenda — impressão 3D, gesso e papelaria — com pedidos pelo WhatsApp.',
    problema:
      'Quem procura lembrancinhas, topos de bolo e brindes com nome ou tema precisa ver o catálogo e pedir orçamento sem fricção. O site organiza os produtos por ocasião e leva o cliente direto para a conversa no WhatsApp.',
    destaques: [
      'Navegação por ocasião: festas, presentes, eventos e brindes corporativos',
      'Vitrine de mais pedidos com preços',
      'Orçamento em um clique pelo WhatsApp',
    ],
    tecnologias: ['Next.js', 'Supabase'],
    imagem: '/projetos/thialabs.jpg',
    links: { online: 'https://thialabs.com.br' },
    exemplo: false,
  },
  {
    id: 'arcademania',
    titulo: 'ArcadeMania',
    resumo: 'Coleção de jogos clássicos reinventados para o navegador, sem anúncios.',
    problema: 'Jogos casuais na web costumam vir cheios de anúncios e interrupções. O ArcadeMania reúne clássicos num só lugar, para jogar direto no navegador.',
    destaques: [
      '8 jogos: Caça-Palavras, Sudoku, Puzzle, Corrida, Campo Minado, Pac-Man, Memória e Tetris',
      'Rankings por nível: fácil, médio e difícil',
      'Visual neon unificado entre os jogos',
    ],
    tecnologias: ['Next.js'],
    imagem: '/projetos/arcademania.jpg',
    links: { online: 'https://games-psi-fawn.vercel.app' },
    exemplo: false,
  },
  {
    id: 'vetorizador',
    titulo: 'Vetorizador',
    resumo: 'Converte imagens PNG ou JPG em SVG direto no navegador — a imagem não sai do computador.',
    problema: 'Transformar uma imagem em vetor normalmente exige software pago ou enviar o arquivo para um servidor. O Vetorizador faz a conversão localmente, com privacidade.',
    destaques: [
      'Estilos: suave, reto, pixel, contorno, adesivo, retícula e rabiscado',
      'Controle de cores automático ou fixo',
      'Remoção de fundo, comparação antes/depois e download do SVG',
    ],
    tecnologias: [],
    imagem: '/projetos/vetorizador.jpg',
    links: { online: 'https://vetorizador.vercel.app' },
    exemplo: false,
  },
  {
    id: 'pixday',
    titulo: 'PixDay — Controle de Mesada',
    resumo: 'Controle de mesada com calendário, tarefas valendo dinheiro e saldo do mês.',
    problema: 'Combinar mesada por tarefas é difícil de acompanhar no dia a dia. O PixDay registra tarefas, pagamentos e saldo num calendário simples.',
    destaques: [
      'Calendário mensal com visão de dia, semana e mês',
      'Tarefas com valor em reais',
      'Resumo de ganhos do mês, do ano, já pago e saldo restante',
    ],
    tecnologias: [],
    imagem: '/projetos/pixday.jpg',
    links: { online: 'https://pixday.vercel.app' },
    exemplo: false,
  },
  {
    id: 'calculadora',
    titulo: 'Calculadora de Preços',
    resumo: 'Descubra qual produto é realmente mais barato comparando o preço por unidade.',
    problema: 'No mercado, embalagens de tamanhos diferentes escondem qual opção compensa. A calculadora converte tudo para a mesma unidade e mostra a mais barata.',
    destaques: [
      'Papel higiênico por metro',
      'Bebidas e limpeza por litro, granel por kg',
      'Itens avulsos por unidade',
    ],
    tecnologias: [],
    imagem: '/projetos/calculadora.jpg',
    links: { online: 'https://app-calculator-self.vercel.app' },
    exemplo: false,
  },
  {
    id: 'diario',
    titulo: 'Diário',
    resumo: 'Diário pessoal com calendário e páginas no estilo caderno.',
    problema: 'Escrever um diário digital pode ser frio. Este app traz o visual de um caderno, com calendário para navegar entre os dias.',
    destaques: ['Calendário para escolher o dia', 'Página com visual de caderno pautado', 'Criação de entradas por data'],
    tecnologias: ['Next.js'],
    imagem: '/projetos/diario.jpg',
    links: { online: 'https://diary-gamma-three.vercel.app' },
    exemplo: false,
  },
  {
    id: 'bawer',
    titulo: 'Bawer',
    resumo: 'Catálogo de cervejas numa prateleira, da mais clara à mais escura.',
    problema:
      'Uma lista de cervejas costuma ser só uma tabela de números. Neste projeto de estudo, a cor organiza o catálogo: as garrafas ficam numa prateleira em ordem de cor, e cada uma abre uma ficha completa.',
    destaques: [
      '18 cervejas ordenadas pela cor (EBC)',
      'Ficha com teor alcoólico, amargor, primeira brassagem e harmonização',
      'Páginas geradas estaticamente com Next.js',
    ],
    tecnologias: ['Next.js', 'React', 'styled-components'],
    imagem: '/projetos/bawer.jpg',
    links: { online: 'https://beer-nextjs-ten.vercel.app' },
    exemplo: false,
  },
  {
    id: 'colheita',
    titulo: 'Colheita',
    resumo: 'Jogo de pegar frutas da árvore com a mão, pela câmera, e pôr no cesto.',
    problema:
      'Jogar com gestos costuma exigir um aparelho próprio. No Colheita basta a câmera: o navegador reconhece a mão e você colhe as frutas fechando os dedos. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Reconhecimento da mão no navegador com TensorFlow.js',
      'Também dá para jogar com mouse ou toque',
      'Partidas de 60 segundos, com frutas douradas que valem mais pontos',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'TensorFlow.js'],
    imagem: '/projetos/colheita.jpg',
    links: { online: 'https://colheita-psi.vercel.app' },
    exemplo: false,
  },
  {
    id: 'tiro-ao-alvo',
    titulo: 'Tiro ao alvo',
    resumo: 'Barraca de tiro no navegador: a mão vira a arma e o dedão é o gatilho.',
    problema:
      'Levar a brincadeira da barraca de parque para a tela sem nenhum controle na mão. A câmera reconhece o gesto: você mira apontando e dispara baixando o dedão. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Mira e gatilho por gestos, com TensorFlow.js no navegador',
      'Patos, alvos e latas valendo de 1 a 3 pontos, em partidas de 60 segundos',
      'Ritmo que acelera até o fim e recarga a cada 6 tiros',
      'Também dá para jogar com mouse ou toque',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'TensorFlow.js'],
    imagem: '/projetos/tiro-ao-alvo.jpg',
    links: { online: 'https://barraca-de-tiro.vercel.app' },
    exemplo: false,
  },
  {
    id: 'canhao',
    titulo: 'Canhão',
    resumo: 'Jogo de física: puxe com a mão, mire e derrube os monstrinhos do castelo.',
    problema:
      'Trazer para a câmera o gesto de puxar e soltar dos jogos de lançamento. Você fecha a mão, puxa para trás e abre para atirar, e o castelo desmonta conforme a física. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Tiro por gestos, com TensorFlow.js no navegador',
      'Física com Matter.js: vidro, madeira e pedra têm resistências diferentes',
      '6 fases, com até 3 estrelas em cada uma',
      'Também dá para jogar com mouse ou toque',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'Matter.js', 'TensorFlow.js'],
    imagem: '/projetos/canhao.jpg',
    links: { online: 'https://canhao-ten.vercel.app' },
    exemplo: false,
  },
  {
    id: 'goleiro',
    titulo: 'Goleiro',
    resumo: 'Jogo de pênaltis com o corpo todo: você se mexe e o goleiro defende igual.',
    problema:
      'Levar os jogos por gestos além da mão. A câmera acompanha braços, tronco e cabeça, e o goleiro na tela repete cada movimento. O gol se adapta ao alcance de quem joga, em pé ou sentado. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Leitura do corpo no navegador com TensorFlow.js (MoveNet)',
      'Mede o alcance dos braços e ajusta o gol a cada pessoa',
      '6 times de bichos, cada um com seu jeito de chutar',
      'Também dá para jogar com mouse ou toque',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'TensorFlow.js'],
    imagem: '/projetos/goleiro.jpg',
    links: { online: 'https://goleiro-two.vercel.app' },
    exemplo: false,
  },
  {
    id: 'robo-laser',
    titulo: 'Robô Laser',
    resumo: 'Jogo de tiro com o rosto: o robô mira para onde você olha e solta laser quando você abre a boca.',
    problema:
      'Jogar sem usar as mãos. A câmera acompanha o rosto e os olhos, e uma medição rápida no começo ajusta a mira a cada pessoa, mesmo de óculos. Onde a leitura é menos precisa, o jogo ajuda. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Leitura do rosto e dos olhos no navegador com TensorFlow.js',
      'Mira ajustada a cada pessoa, com ou sem óculos',
      '6 fases, da visita dos discos lentos até a nave-mãe',
      'Discos dourados deixam o laser mais forte ou mais longo por alguns segundos',
      'Também dá para jogar com mouse ou toque',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'TensorFlow.js'],
    imagem: '/projetos/robo-laser.jpg',
    links: { online: 'https://robo-laser.vercel.app' },
    exemplo: false,
  },
  {
    id: 'rebatedor',
    titulo: 'Rebatedor',
    resumo: 'Baseball com o corpo: gire os braços para rebater e balance-os para correr pelas bases.',
    problema:
      'Acertar uma bola em movimento só com a câmera, que sempre vê o giro com atraso. Um treino de três bolas mede esse atraso e a força de cada pessoa, e o jogo desconta os dois. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Leitura dos braços no navegador com TensorFlow.js',
      'O tempo, a altura e a força do giro decidem para onde a bola vai',
      'O corredor só anda enquanto você balança os braços',
      '6 arremessadores, cada um com o seu truque',
      'Também dá para jogar com mouse, toque ou teclado',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'TensorFlow.js'],
    imagem: '/projetos/rebatedor.jpg',
    links: { online: 'https://rebatedor.vercel.app' },
    exemplo: false,
  },
  {
    id: 'joquempo',
    titulo: 'Joquempô',
    resumo: 'Pedra, papel e tesoura contra uma máquina de fliperama: mostre a sua jogada para a câmera no "pô".',
    problema:
      'Ler a jogada no instante certo, porque cada pessoa abre a mão um pouco depois do "pô" e passa por outras formas no caminho. O jogo espera a mão firmar e repete a rodada quando fica em dúvida. A imagem é lida no próprio aparelho e não é enviada.',
    destaques: [
      'Leitura dos dedos em 3D no navegador com TensorFlow.js',
      'A máquina escolhe antes de ver a sua mão',
      '6 adversários, cada um com uma mania para descobrir',
      'Menus escolhidos com a mão',
      'Também dá para jogar com mouse, toque ou teclado',
    ],
    tecnologias: ['Next.js', 'React', 'TypeScript', 'TensorFlow.js'],
    imagem: '/projetos/joquempo.jpg',
    links: { online: 'https://joquempo.vercel.app' },
    exemplo: false,
  },
]

export const site: Site = {
  url: 'https://deskvite-gold.vercel.app',
  titulo: 'Tiago Kiseliauskas — Tech Lead · Full Stack',
  descricao: 'Uno duas carreiras: 15 anos como designer gráfico e, desde 2020, desenvolvimento full stack na Eureka Digital, hoje como Tech Lead.',
  exemplo: false,
}

/** Projetos que aparecem na janela Jogos (ids de `projetos`) e abrem para jogar ali mesmo. */
const JOGOS_IDS = ['colheita', 'tiro-ao-alvo', 'canhao', 'goleiro', 'robo-laser', 'rebatedor', 'joquempo']
export const jogos: Projeto[] = projetos.filter((p) => JOGOS_IDS.includes(p.id))
