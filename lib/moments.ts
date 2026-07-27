export type Comment = {
  author: string
  text: string
}

export type Moment = {
  id: number
  image: string
  caption: string
  location: string
  date: string
  likes: number
  liked: boolean
  comments: Comment[]
}

// Troque a data abaixo pela data em que voces comecaram a namorar (ano, mes 0-11, dia)
export const RELATIONSHIP_START = new Date(2023, 4, 20)

export const PROFILE = {
  username: 'nossos.momentos',
  displayName: 'Nossos Momentos',
  avatar: '/photos/perfil.jpeg',
  bio: 'Um cantinho so nosso \u2665\nColecionando memorias que valem mais que mil fotos.\nCada dia ao seu lado e o meu lugar favorito.',
  posts: 10,
  followers: '\u221E',
  following: '2',
}

export const STORIES = [
  { id: 1, label: 'CCBB', image: '/photos/ccbb-primeira.jpeg' },
  { id: 2, label: 'Guerreira', image: '/photos/museu-rock.jpeg' },
  { id: 3, label: 'Encontros', image: '/photos/encontro-1.jpeg' },
  { id: 4, label: 'Em casa', image: '/photos/espelho-abraco.jpeg' },
  { id: 5, label: 'Jogos', image: '/photos/noite-jogos.jpeg' },
  { id: 6, label: 'Nos dois', image: '/photos/encontro-2.jpeg' },
]

export const MOMENTS: Moment[] = [
  {
    id: 1,
    image: '/photos/flor.jpeg',
    caption:
      'Uma flor pra voce, porque nenhuma jardim seria bonito o suficiente pra te comparar. Te amo.',
    location: 'Pensando em voce',
    date: 'Recentemente',
    likes: 168,
    liked: false,
    comments: [{ author: 'voce', text: 'a mais linda de todas sou eu? \u2665' }],
  },
  {
    id: 2,
    image: '/photos/espelho-beijo.jpeg',
    caption:
      'Meu lugar preferido do mundo e bem aqui, coladinho em voce. Que sorte a minha.',
    location: 'Nosso cantinho',
    date: 'Um dia perfeito',
    likes: 142,
    liked: false,
    comments: [{ author: 'voce', text: 'meu amor \u2665' }],
  },
  {
    id: 3,
    image: '/photos/espelho-abraco.jpeg',
    caption:
      'Aquele abraco que faz o dia inteiro valer a pena. Fico bobo de te olhar sorrindo.',
    location: 'Em casa',
    date: 'Sempre que da',
    likes: 137,
    liked: false,
    comments: [],
  },
  {
    id: 4,
    image: '/photos/espelho-peace.jpeg',
    caption:
      'Deixou a marca do batom na minha bochecha e a marca de voce no meu coracao. Nao apago nenhuma das duas.',
    location: 'Bagunca boa',
    date: 'Nossa vibe',
    likes: 129,
    liked: false,
    comments: [{ author: 'voce', text: 'kkk voce e bobo, te amo' }],
  },
  {
    id: 5,
    image: '/photos/encontro-1.jpeg',
    caption:
      'Sorriso que ilumina qualquer lugar escuro. Com voce ate a noite mais comum vira especial.',
    location: 'Por ai',
    date: 'Mais um encontro',
    likes: 121,
    liked: false,
    comments: [],
  },
  {
    id: 6,
    image: '/photos/encontro-2.jpeg',
    caption:
      'Rindo de nada e de tudo ao mesmo tempo. Eu escolheria voce de novo, sempre.',
    location: 'Nosso date',
    date: 'Noite boa',
    likes: 118,
    liked: false,
    comments: [{ author: 'voce', text: 'te amo demais' }],
  },
  {
    id: 7,
    image: '/photos/noite-jogos.jpeg',
    caption:
      'Noite de jogos, risada com os amigos e voce do meu lado. Assim a vida fica completa.',
    location: 'Noite de jogos',
    date: 'Encontro em grupo',
    likes: 94,
    liked: false,
    comments: [],
  },
  {
    id: 8,
    image: '/photos/ilustracao.jpeg',
    caption:
      'Ate desenhados a gente combina. Eu e voce, deitados no mesmo mundinho de flores.',
    location: 'Arte de nos dois',
    date: 'Presente especial',
    likes: 133,
    liked: false,
    comments: [{ author: 'voce', text: 'que fofo isso \u2665' }],
  },
  {
    id: 9,
    image: '/photos/museu-rock.jpeg',
    caption:
      'Voce e a minha guerreira. No rock, na vida e em todos os lugares que a gente decide explorar juntos.',
    location: 'CCBB',
    date: 'Nosso rolê no museu',
    likes: 126,
    liked: false,
    comments: [{ author: 'voce', text: 'sua guerreira pra sempre' }],
  },
  {
    id: 10,
    image: '/photos/ccbb-primeira.jpeg',
    caption:
      'A primeira foto que a gente tirou como casal, no CCBB. Foi ali que comecou a minha historia favorita. Obrigado por cada dia desde entao \u2665',
    location: 'CCBB \u2022 onde tudo comecou',
    date: 'Nosso comeco',
    likes: 201,
    liked: false,
    comments: [{ author: 'voce', text: 'o comeco de tudo \u2665' }],
  },
]
