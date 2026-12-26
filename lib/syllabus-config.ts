export type Qualification =
  | 'Year 7'
  | 'Year 8'
  | 'Year 9'
  | 'IGCSE'
  | 'AS Level'
  | 'A Level';

export interface PaperDef {
  id: 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6';
  label: string;
  kind: 'mcq' | 'structured';
}

export interface SubjectDef {
  code: string;
  name: string;
  level: Qualification;
  papers: PaperDef[];
}

export const SUBJECTS: SubjectDef[] = [
  ...(['Year 7', 'Year 8', 'Year 9'] as const).flatMap((level): SubjectDef[] => [
    {
      code: '0862',
      name: 'Lower Secondary Mathematics',
      level,
      papers: [
        { id: 'p1', label: 'Paper 1 (Non-Calculator)', kind: 'structured' },
        { id: 'p2', label: 'Paper 2 (Calculator)', kind: 'structured' },
      ],
    },
    {
      code: '0893',
      name: 'Lower Secondary Science',
      level,
      papers: [
        { id: 'p1', label: 'Paper 1 (Structured)', kind: 'structured' },
        { id: 'p2', label: 'Paper 2 (Structured)', kind: 'structured' },
      ],
    },
  ]),
  {
    code: '0580',
    name: 'Mathematics',
    level: 'IGCSE',
    papers: [
      { id: 'p1', label: 'Paper 1 (Non-Calculator Core)', kind: 'structured' },
      { id: 'p2', label: 'Paper 2 (Non-Calculator Extended)', kind: 'structured' },
      { id: 'p3', label: 'Paper 3 (Calculator Core)', kind: 'structured' },
      { id: 'p4', label: 'Paper 4 (Calculator Extended)', kind: 'structured' },
    ],
  },
  ...(['0610', '0620', '0625'] as const).map((code) => ({
    code,
    name: code === '0610' ? 'Biology' : code === '0620' ? 'Chemistry' : 'Physics',
    level: 'IGCSE' as const,
    papers: [
      { id: 'p1' as const, label: 'Paper 1 (Core MCQs)', kind: 'mcq' as const },
      { id: 'p2' as const, label: 'Paper 2 (Extended MCQs)', kind: 'mcq' as const },
      { id: 'p3' as const, label: 'Paper 3 (Core Structured)', kind: 'structured' as const },
      { id: 'p4' as const, label: 'Paper 4 (Extended Structured)', kind: 'structured' as const },
      { id: 'p6' as const, label: 'Paper 6 (Alt. to Practical)', kind: 'structured' as const },
    ],
  })),
  ...(['9700', '9701', '9702'] as const).flatMap((code): SubjectDef[] => {
    const name = code === '9700' ? 'Biology' : code === '9701' ? 'Chemistry' : 'Physics';
    return [
      {
        code,
        name,
        level: 'AS Level',
        papers: [
          { id: 'p1', label: 'Paper 1 (MCQs)', kind: 'mcq' },
          { id: 'p2', label: 'Paper 2 (Structured)', kind: 'structured' },
          { id: 'p3', label: 'Paper 3 (Practical)', kind: 'structured' },
        ],
      },
      {
        code,
        name,
        level: 'A Level',
        papers: [
          { id: 'p4', label: 'Paper 4 (Structured)', kind: 'structured' },
          { id: 'p5', label: 'Paper 5 (Practical / Analysis)', kind: 'structured' },
        ],
      },
    ];
  }),
  {
    code: '9709',
    name: 'Mathematics',
    level: 'AS Level',
    papers: [
      { id: 'p1', label: 'Paper 1 (Pure Mathematics 1)', kind: 'structured' },
      { id: 'p2', label: 'Paper 2 (Pure Mathematics 2)', kind: 'structured' },
      { id: 'p4', label: 'Paper 4 (Mechanics)', kind: 'structured' },
      { id: 'p5', label: 'Paper 5 (Prob. & Stats 1)', kind: 'structured' },
    ],
  },
  {
    code: '9709',
    name: 'Mathematics',
    level: 'A Level',
    papers: [
      { id: 'p3', label: 'Paper 3 (Pure Mathematics 3)', kind: 'structured' },
      { id: 'p4', label: 'Paper 4 (Mechanics)', kind: 'structured' },
      { id: 'p5', label: 'Paper 5 (Prob. & Stats 1)', kind: 'structured' },
      { id: 'p6', label: 'Paper 6 (Prob. & Stats 2)', kind: 'structured' },
    ],
  },
];

export function paperStorageKey(
  level: Qualification,
  code: string,
  paperId: PaperDef['id']
) {
  return `${level.toLowerCase().replace(/\s+/g, '-')}:${code}:${paperId}`;
}
