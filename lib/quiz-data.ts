export interface QuizOption {
  id: string
  label: string
  value: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: QuizOption[]
}

export interface SportResult {
  sport: string
  title: string
  description: string
  color: string
  emoji: string
}

// — Sport recommendation quiz —

export const SPORT_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Wie würdest du dich selbst beschreiben?',
    options: [
      { id: 'a', label: 'Geduldig und strategisch', value: 'bjj' },
      { id: 'b', label: 'Explosiv und direkt', value: 'nogi' },
      { id: 'c', label: 'Athletisch und kampflustig', value: 'wrestling' },
      { id: 'd', label: 'Verspielt und neugierig', value: 'kids' },
    ],
  },
  {
    id: 'q2',
    question: 'Was motiviert dich beim Training?',
    options: [
      { id: 'a', label: 'Technische Tiefe & Schach am Boden', value: 'bjj' },
      { id: 'b', label: 'Schnelligkeit & Adrenalin', value: 'nogi' },
      { id: 'c', label: 'Körperliche Dominanz & Takedowns', value: 'wrestling' },
      { id: 'd', label: 'Spaß & neue Freunde finden', value: 'kids' },
    ],
  },
  {
    id: 'q3',
    question: 'Welche Trainingszeit bevorzugst du?',
    options: [
      { id: 'a', label: 'Abends nach der Arbeit', value: 'bjj' },
      { id: 'b', label: 'Wann immer möglich — ich bin flexibel', value: 'nogi' },
      { id: 'c', label: 'Morgens, früh raus', value: 'wrestling' },
      { id: 'd', label: 'Nachmittags nach der Schule', value: 'kids' },
    ],
  },
  {
    id: 'q4',
    question: 'Was ist dir im Kampfsport am wichtigsten?',
    options: [
      { id: 'a', label: 'Selbstverteidigung & Technik', value: 'bjj' },
      { id: 'b', label: 'Wettkampf & Progression', value: 'nogi' },
      { id: 'c', label: 'Kondition & Kraft', value: 'wrestling' },
      { id: 'd', label: 'Charakter & Disziplin aufbauen', value: 'kids' },
    ],
  },
  {
    id: 'q5',
    question: 'Wie alt bist du?',
    options: [
      { id: 'a', label: '5–14 Jahre', value: 'kids' },
      { id: 'b', label: '15–25 Jahre', value: 'nogi' },
      { id: 'c', label: '26–40 Jahre', value: 'bjj' },
      { id: 'd', label: '40+ Jahre', value: 'bjj' },
    ],
  },
]

export const SPORT_RESULTS: Record<string, SportResult> = {
  bjj: {
    sport: 'Gi BJJ',
    title: 'Brazilian Jiu-Jitsu (Gi)',
    description:
      'Du liebst Strategie, Geduld und technische Tiefe. BJJ mit Gi ist für dich — das Schachspiel der Kampfkünste. Hebelwirkung über Kraft, Technik über Athletik.',
    color: '#dc2626',
    emoji: '🥋',
  },
  nogi: {
    sport: 'No-Gi',
    title: 'No-Gi Grappling',
    description:
      'Du willst es schnell, modern und ohne Gi. No-Gi ist dynamischer, direkter und der kürzeste Weg zum Wettkampf-Grappling.',
    color: '#1d4ed8',
    emoji: '⚡',
  },
  wrestling: {
    sport: 'Wrestling',
    title: 'Wrestling',
    description:
      'Kraft, Explosivität und Kontrolle — Wrestling bringt dich auf und hält dich oben. Die Basis aller Grappling-Disziplinen.',
    color: '#16a34a',
    emoji: '💪',
  },
  kids: {
    sport: 'Kids BJJ',
    title: 'Kids Jiu-Jitsu',
    description:
      'BJJ für Kinder von 5–14 Jahren. Spaß, Disziplin, Respekt und die besten Freundschaften — auf der Matte beginnt der Charakter.',
    color: '#d97706',
    emoji: '⭐',
  },
}

function tally(answers: string[]): string {
  const counts: Record<string, number> = {}
  for (const a of answers) counts[a] = (counts[a] ?? 0) + 1
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'bjj'
}

export function calcSportResult(answers: string[]): SportResult {
  return SPORT_RESULTS[tally(answers)] ?? SPORT_RESULTS.bjj
}

// — BJJ knowledge quiz —

export interface KnowledgeQuestion {
  id: string
  question: string
  options: string[]
  correct: number
  explanation: string
}

export const BJJ_KNOWLEDGE_QUESTIONS: KnowledgeQuestion[] = [
  {
    id: 'k1',
    question: 'Was bedeutet "BJJ"?',
    options: ['Brazilian Judo Jitsu', 'Brazilian Jiu-Jitsu', 'Boxing & Judo Jitsu', 'Basic Jiu-Jitsu'],
    correct: 1,
    explanation: 'BJJ steht für Brazilian Jiu-Jitsu — eine Kampfkunst, die aus japanischem Judo und Ju-Jitsu entstanden ist.',
  },
  {
    id: 'k2',
    question: 'Welche Familie hat BJJ in Brasilien populär gemacht?',
    options: ['Santos', 'Silva', 'Gracie', 'Nogueira'],
    correct: 2,
    explanation: 'Die Gracie-Familie — vor allem Hélio und Carlos Gracie — hat BJJ entwickelt und weltbekannt gemacht.',
  },
  {
    id: 'k3',
    question: 'Was ist ein "Guard" im BJJ?',
    options: [
      'Eine Verteidigung mit den Armen',
      'Eine Bodenposition, bei der man mit den Beinen den Gegner kontrolliert',
      'Ein Angriff von oben',
      'Eine Standsituation',
    ],
    correct: 1,
    explanation: 'Guard ist eine Bodenposition, in der du auf dem Rücken liegst und den Gegner mit deinen Beinen kontrollierst.',
  },
  {
    id: 'k4',
    question: 'Was ist "Oss" (oder "Osu")?',
    options: [
      'Ein Angriff',
      'Ein respektvoller Gruß im Kampfsport',
      'Der Name einer Technik',
      'Eine Gürtelfarbe',
    ],
    correct: 1,
    explanation: '"Oss/Osu" ist ein respektvoller Ausdruck im Kampfsport — er zeigt Respekt, Dankbarkeit und Entschlossenheit.',
  },
  {
    id: 'k5',
    question: 'Wie signalisiert man im Training, dass man aufgeben möchte?',
    options: ['Schreien', 'Klopfen (Tap)', 'Aufstehen', 'Nichts tun'],
    correct: 1,
    explanation: 'Klopfen (Tap) bedeutet "ich gebe auf". Sicherheit geht vor — immer tippen, nie zu stolz dafür sein.',
  },
  {
    id: 'k6',
    question: 'Was ist die höchste Gürtelstufe im BJJ?',
    options: ['Braun', 'Rot', 'Schwarz', 'Rot-Schwarz'],
    correct: 2,
    explanation: 'Im praktischen Wettkampf-BJJ ist Schwarz der höchste Gürtel. Danach gibt es noch Coral und Rot für Grandmasters.',
  },
  {
    id: 'k7',
    question: 'Was ist eine "Armbar" (Juji-gatame)?',
    options: [
      'Ein Würgegriff',
      'Ein Hebel am Ellbogengelenk',
      'Ein Beinschloss',
      'Eine Wurfbewegung',
    ],
    correct: 1,
    explanation: 'Armbar (Juji-gatame) ist ein Hebel, bei dem das Ellbogengelenk des Gegners übergestreckt wird — eine der Grundtechniken im BJJ.',
  },
  {
    id: 'k8',
    question: 'Wie nennt man das freie Üben ohne festgelegten Ablauf im BJJ?',
    options: ['Kata', 'Randori / Rolling', 'Shiai', 'Uchi-komi'],
    correct: 1,
    explanation: '"Rolling" (auch Randori) ist das freie Sparring im BJJ — hier wird das Gelernte gegen einen Partner angewendet.',
  },
  {
    id: 'k9',
    question: 'Was bedeutet "Gi" im BJJ-Kontext?',
    options: [
      'Eine Technik',
      'Der Kampfanzug (Kimono)',
      'Ein Wettkampf',
      'Eine Gürtelfarbe',
    ],
    correct: 1,
    explanation: 'Gi (oder Kimono) ist der traditionelle BJJ-Anzug aus Baumwolle — das Jacket und die Hose, die im Gi-Training getragen werden.',
  },
  {
    id: 'k10',
    question: 'Was ist "Mount" im BJJ?',
    options: [
      'Eine Angriffstechnik im Stehen',
      'Eine dominante Bodenposition, bei der man rittlings auf dem Gegner sitzt',
      'Ein Schultergriff',
      'Ein Beinschloss',
    ],
    correct: 1,
    explanation: 'Mount ist eine der dominantesten Bodenpositionen: Du sitzt rittlings auf dem Brustkorb des Gegners und kontrollierst ihn von oben.',
  },
]
