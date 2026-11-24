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
  bio: 'Um lugar só nosso.\nGuardando os dias que merecem ficar.\nAo seu lado, até o comum vira lembrança.',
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
      'Uma flor para você — embora nenhum jardim chegue perto. Te amo.',
    location: 'Pensando em você',
    date: 'Recentemente',
    likes: 168,
    liked: false,
    comments: [{ author: 'você', text: 'a mais linda de todas sou eu? \u2665' }],
  },
  {
    id: 2,
    image: '/photos/espelho-beijo.jpeg',
    caption:
      'Meu lugar preferido do mundo é aqui, pertinho de você. Que sorte a minha.',
    location: 'Nosso cantinho',
    date: 'Um dia perfeito',
    likes: 142,
    liked: false,
    comments: [{ author: 'você', text: 'meu amor \u2665' }],
  },
  {
    id: 3,
    image: '/photos/espelho-abraco.jpeg',
    caption:
      'Aquele abraço que dá outro sentido ao dia. Ainda me perco no seu sorriso.',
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
      'Ficou o batom na minha bochecha e você, como sempre, na minha memória. Não apagaria nenhum dos dois.',
    location: 'Bagunca boa',
    date: 'Nossa vibe',
    likes: 129,
    liked: false,
    comments: [{ author: 'você', text: 'kkk voce e bobo, te amo' }],
  },
  {
    id: 5,
    image: '/photos/encontro-1.jpeg',
    caption:
      'Seu sorriso encontra luz até nos dias mais quietos. Com você, qualquer noite ganha outro nome.',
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
      'Rindo de nada e de tudo, como se o tempo tivesse parado. Eu escolheria você outra vez.',
    location: 'Nosso date',
    date: 'Noite boa',
    likes: 118,
    liked: false,
    comments: [{ author: 'você', text: 'te amo demais' }],
  },
  {
    id: 7,
    image: '/photos/noite-jogos.jpeg',
    caption:
      'Jogos, amigos e você ao meu lado. Às vezes, a felicidade é exatamente isso.',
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
      'Até no papel, a gente encontra o mesmo mundo — cheio de flores e de nós dois.',
    location: 'Arte de nos dois',
    date: 'Presente especial',
    likes: 133,
    liked: false,
    comments: [{ author: 'você', text: 'que fofo isso \u2665' }],
  },
  {
    id: 9,
    image: '/photos/museu-rock.jpeg',
    caption:
      'Minha parceira de descobertas: no rock, na vida e em todo lugar que ainda vamos conhecer.',
    location: 'CCBB',
    date: 'Nosso rolê no museu',
    likes: 126,
    liked: false,
    comments: [{ author: 'você', text: 'sua guerreira pra sempre' }],
  },
  {
    id: 10,
    image: '/photos/ccbb-primeira.jpeg',
    caption:
      'Nossa primeira foto no CCBB. Sem saber, ali começava a história que eu mais gosto de viver. Obrigado por cada dia.',
    location: 'CCBB \u2022 onde tudo comecou',
    date: 'Nosso comeco',
    likes: 201,
    liked: false,
    comments: [{ author: 'você', text: 'o comeco de tudo \u2665' }],
  },
]
