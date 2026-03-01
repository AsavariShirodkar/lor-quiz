interface Option {
  label: string;
  value: string;
}

interface Question {
  id: number;
  text: string;
  options: Option[];
}

export const questions: Question[] = [
  {
    id: 1,
    text: "What is your current coding level?",
    options: [
      { label: "I have never coded",             value: "never" },
      { label: "I know basics of one language",  value: "basics" },
      { label: "I have built small projects",    value: "projects" },
      { label: "I am comfortable with DSA",      value: "dsa" },
    ],
  },
  {
    id: 2,
    text: "Which year are you in?",
    options: [
      { label: "First Year",  value: "year_1" },
      { label: "Second Year", value: "year_2" },
      { label: "Third Year",  value: "year_3" },
      { label: "Fourth Year", value: "year_4" },
    ],
  },
  {
    id: 3,
    text: "Do you enjoy solving logical puzzles?",
    options: [
      { label: "Yes",        value: "yes" },
      { label: "Sometimes",  value: "sometimes" },
      { label: "Not really", value: "no" },
    ],
  },
  {
    id: 4,
    text: "Do you prefer seeing visual results quickly?",
    options: [
      { label: "Yes",            value: "yes" },
      { label: "Doesn't matter", value: "neutral" },
      { label: "No",             value: "no" },
    ],
  },
  {
    id: 5,
    text: "Do you enjoy understanding how things work internally?",
    options: [
      { label: "Very much",  value: "very_much" },
      { label: "A little",   value: "a_little" },
      { label: "Not really", value: "no" },
    ],
  },
  {
    id: 6,
    text: "Would you rather:",
    options: [
      { label: "Build apps users interact with",         value: "frontend" },
      { label: "Work on system logic behind the scenes", value: "backend" },
      { label: "Automate repetitive tasks",              value: "automation" },
      { label: "Optimize performance",                   value: "performance" },
    ],
  },
  {
    id: 7,
    text: "Are you okay with strict syntax and rules?",
    options: [
      { label: "Yes",     value: "yes" },
      { label: "Depends", value: "depends" },
      { label: "No",      value: "no" },
    ],
  },
  {
    id: 8,
    text: "Do you enjoy debugging deeply?",
    options: [
      { label: "Yes",               value: "yes" },
      { label: "Only if necessary", value: "sometimes" },
      { label: "No",                value: "no" },
    ],
  },
  {
    id: 9,
    text: "Are you currently learning C/C++ in college?",
    options: [
      { label: "Yes", value: "yes" },
      { label: "No",  value: "no" },
    ],
  },
  {
    id: 10,
    text: "Do you want something aligned with placements?",
    options: [
      { label: "Yes",      value: "yes" },
      { label: "Not sure", value: "not_sure" },
      { label: "No",       value: "no" },
    ],
  },
  {
    id: 11,
    text: "Do you prefer:",
    options: [
      { label: "Structure & discipline",              value: "structured" },
      { label: "Flexibility & quick experimentation", value: "flexible" },
    ],
  },
  {
    id: 12,
    text: "Do you get bored if results take long?",
    options: [
      { label: "Yes", value: "yes" },
      { label: "No",  value: "no" },
    ],
  },
  {
    id: 13,
    text: "Would you enjoy building websites?",
    options: [
      { label: "Yes",   value: "yes" },
      { label: "Maybe", value: "maybe" },
      { label: "No",    value: "no" },
    ],
  },
  {
    id: 14,
    text: "Are you interested in data / AI / automation?",
    options: [
      { label: "Yes",   value: "yes" },
      { label: "Maybe", value: "maybe" },
      { label: "No",    value: "no" },
    ],
  },
];
