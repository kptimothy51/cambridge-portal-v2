export interface SeoPaperInfo {
  label: string;
  tier: string;
  duration: string;
  marks: string;
}

export interface SeoSyllabus {
  code: string;
  title: string;
  shortTitle: string;
  group: 'KS3' | 'IGCSE' | 'AS & A Level';
  yearRange: string;
  examSeries: string;
  description: string;
  weeklyHours: number;
  topics: string[];
  keySkills: string[];
  papers: SeoPaperInfo[];
  relatedCodes: string[];
}

export const SEO_SYLLABUSES: SeoSyllabus[] = [
  {
    code: '0862',
    title: 'Lower Secondary Mathematics',
    shortTitle: 'KS3 Maths',
    group: 'KS3',
    yearRange: 'Years 7–9',
    examSeries: 'Checkpoint (April / October)',
    description:
      'Revise Cambridge 0862 Lower Secondary Mathematics (Years 7–9) with subtopic mastery heatmaps, quadratic visualizers, isolated Checkpoint papers, and diagnostic parent reports.',
    weeklyHours: 4,
    topics: ['Number & Calculation', 'Algebra & Functions', 'Geometry & Measure', 'Statistics & Probability'],
    keySkills: ['Algebraic manipulation', 'Ratio and proportion', 'Geometric reasoning', 'Statistical interpretation'],
    papers: [
      { label: 'Paper 1 · Non-Calculator', tier: 'Checkpoint', duration: '1 hr', marks: '50' },
      { label: 'Paper 2 · Calculator', tier: 'Checkpoint', duration: '1 hr', marks: '50' },
    ],
    relatedCodes: ['0893', '0580', '9709'],
  },
  {
    code: '0893',
    title: 'Lower Secondary Science',
    shortTitle: 'KS3 Science',
    group: 'KS3',
    yearRange: 'Years 7–9',
    examSeries: 'Checkpoint (April / October)',
    description:
      'Master Cambridge 0893 Lower Secondary Science with mantle convection and carbon cycle simulations, topic mastery heatmaps, and Checkpoint practice papers.',
    weeklyHours: 4,
    topics: ['Biology & Life Processes', 'Chemistry & Reactivity', 'Physics & Forces', 'Earth & Space Systems'],
    keySkills: ['Scientific enquiry', 'Data plotting & analysis', 'Earth system modelling', 'Chemical & energy concepts'],
    papers: [
      { label: 'Paper 1 · Checkpoint Theory', tier: 'Checkpoint', duration: '45 min', marks: '50' },
      { label: 'Paper 2 · Enquiry & Application', tier: 'Checkpoint', duration: '45 min', marks: '50' },
    ],
    relatedCodes: ['0862', '0610', '0620', '0625'],
  },
  {
    code: '0580',
    title: 'IGCSE Mathematics',
    shortTitle: 'IGCSE Maths',
    group: 'IGCSE',
    yearRange: 'Years 10–11',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Prepare for Cambridge IGCSE 0580 Mathematics with Core & Extended outcome filters, isolated Papers 1–4 (non-calculator & calculator), and live mastery heatmaps.',
    weeklyHours: 5,
    topics: ['Number & Surds', 'Algebra & Graphs', 'Coordinate Geometry', 'Trigonometry', 'Probability & Statistics'],
    keySkills: ['Non-calculator fluency', 'Algebra & functions', 'Trigonometry & vectors', 'Bounds & accuracy'],
    papers: [
      { label: 'Paper 1 · Non-Calculator (Core)', tier: 'Core', duration: '1 hr 30 min', marks: '80' },
      { label: 'Paper 2 · Non-Calculator (Extended)', tier: 'Extended', duration: '2 hrs', marks: '100' },
      { label: 'Paper 3 · Calculator (Core)', tier: 'Core', duration: '1 hr 30 min', marks: '80' },
      { label: 'Paper 4 · Calculator (Extended)', tier: 'Extended', duration: '2 hrs', marks: '100' },
    ],
    relatedCodes: ['0862', '0625', '9709'],
  },
  {
    code: '0610',
    title: 'IGCSE Biology',
    shortTitle: 'IGCSE Biology',
    group: 'IGCSE',
    yearRange: 'Years 10–11',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Revise Cambridge IGCSE 0610 Biology across Core & Extended tiers with interactive enzyme rate curves, isolated Papers 1–4 & 6, and diagnostic mastery reports.',
    weeklyHours: 4,
    topics: ['Cells & Organisation', 'Enzymes & Catalysis', 'Movement Into & Out of Cells', 'Gas Exchange & Respiration', 'Genetics & Ecology'],
    keySkills: ['Biological drawing', 'Experimental planning (Paper 6)', 'Data graph evaluation', 'Mark-scheme term precision'],
    papers: [
      { label: 'Paper 1 · Core MCQs', tier: 'Core', duration: '45 min', marks: '40' },
      { label: 'Paper 2 · Extended MCQs', tier: 'Extended', duration: '45 min', marks: '40' },
      { label: 'Paper 3 · Core Structured', tier: 'Core', duration: '1 hr 15 min', marks: '80' },
      { label: 'Paper 4 · Extended Structured', tier: 'Extended', duration: '1 hr 15 min', marks: '80' },
      { label: 'Paper 6 · Alt. to Practical', tier: 'All', duration: '1 hr', marks: '40' },
    ],
    relatedCodes: ['0893', '0620', '9700'],
  },
  {
    code: '0620',
    title: 'IGCSE Chemistry',
    shortTitle: 'IGCSE Chemistry',
    group: 'IGCSE',
    yearRange: 'Years 10–11',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Study Cambridge IGCSE 0620 Chemistry with exothermic/endothermic reaction curves, isolated Papers 1–4 & 6, stoichiometry worksheets, and live mastery heatmaps.',
    weeklyHours: 4,
    topics: ['States of Matter & Atoms', 'Stoichiometry & Moles', 'Chemical Energetics', 'Acids, Bases & Salts', 'Organic Chemistry'],
    keySkills: ['Balancing equations', 'Mole calculations', 'Energy profile analysis', 'Ion test recall'],
    papers: [
      { label: 'Paper 1 · Core MCQs', tier: 'Core', duration: '45 min', marks: '40' },
      { label: 'Paper 2 · Extended MCQs', tier: 'Extended', duration: '45 min', marks: '40' },
      { label: 'Paper 3 · Core Structured', tier: 'Core', duration: '1 hr 15 min', marks: '80' },
      { label: 'Paper 4 · Extended Structured', tier: 'Extended', duration: '1 hr 15 min', marks: '80' },
      { label: 'Paper 6 · Alt. to Practical', tier: 'All', duration: '1 hr', marks: '40' },
    ],
    relatedCodes: ['0893', '0610', '9701'],
  },
  {
    code: '0625',
    title: 'IGCSE Physics',
    shortTitle: 'IGCSE Physics',
    group: 'IGCSE',
    yearRange: 'Years 10–11',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Master Cambridge IGCSE 0625 Physics with live transverse wave (v = fλ) simulations, isolated Papers 1–4 & 6, formula worksheets, and diagnostic heatmaps.',
    weeklyHours: 4,
    topics: ['Motion & Forces', 'Thermal Physics', 'Waves & Optics', 'Electricity & Magnetism', 'Nuclear & Space Physics'],
    keySkills: ['Unit conversions', 'Circuit & ray diagrams', 'Wave equation modelling', 'Significant figure accuracy'],
    papers: [
      { label: 'Paper 1 · Core MCQs', tier: 'Core', duration: '45 min', marks: '40' },
      { label: 'Paper 2 · Extended MCQs', tier: 'Extended', duration: '45 min', marks: '40' },
      { label: 'Paper 3 · Core Structured', tier: 'Core', duration: '1 hr 15 min', marks: '80' },
      { label: 'Paper 4 · Extended Structured', tier: 'Extended', duration: '1 hr 15 min', marks: '80' },
      { label: 'Paper 6 · Alt. to Practical', tier: 'All', duration: '1 hr', marks: '40' },
    ],
    relatedCodes: ['0580', '0620', '9702'],
  },
  {
    code: '9700',
    title: 'AS & A Level Biology',
    shortTitle: 'A Level Biology',
    group: 'AS & A Level',
    yearRange: 'Years 12–13',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Structured Cambridge 9700 AS & A Level Biology preparation with separated AS (Papers 1–3) and A Level (Papers 4–5) tabs, enzyme kinetics, and progress tracking.',
    weeklyHours: 6,
    topics: ['Cell Structure & Biological Molecules (AS)', 'Enzymes & Kinetics (AS)', 'Transport & Immunity (AS)', 'Energy & Respiration (A2)', 'Inherited Change (A2)'],
    keySkills: ['Microscopy & graticules', 'Practical planning (Paper 5)', 'Biochemical pathways', 'Synoptic evaluation'],
    papers: [
      { label: 'Paper 1 · AS Multiple Choice', tier: 'AS', duration: '1 hr 15 min', marks: '40' },
      { label: 'Paper 2 · AS Structured', tier: 'AS', duration: '1 hr 15 min', marks: '60' },
      { label: 'Paper 3 · Advanced Practical', tier: 'AS', duration: '2 hrs', marks: '40' },
      { label: 'Paper 4 · A Level Structured', tier: 'A2', duration: '2 hrs', marks: '100' },
      { label: 'Paper 5 · Planning & Analysis', tier: 'A2', duration: '1 hr 15 min', marks: '30' },
    ],
    relatedCodes: ['0610', '9701', '9709'],
  },
  {
    code: '9701',
    title: 'AS & A Level Chemistry',
    shortTitle: 'A Level Chemistry',
    group: 'AS & A Level',
    yearRange: 'Years 12–13',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Complete Cambridge 9701 AS & A Level Chemistry revision with separated AS/A2 topics, enthalpy & Gibbs free energy guides, isolated Papers 1–5, and diagnostic reports.',
    weeklyHours: 6,
    topics: ['Chemical Energetics (AS)', 'Equilibria & Reaction Kinetics (AS)', 'Organic Mechanisms (AS)', 'Entropy & Gibbs Free Energy (A2)', 'Electrochemistry (A2)'],
    keySkills: ['Hess’s Law cycles', 'Organic synthesis', 'Spectroscopy analysis', 'Error propagation (Paper 5)'],
    papers: [
      { label: 'Paper 1 · AS Multiple Choice', tier: 'AS', duration: '1 hr 15 min', marks: '40' },
      { label: 'Paper 2 · AS Structured', tier: 'AS', duration: '1 hr 15 min', marks: '60' },
      { label: 'Paper 3 · Advanced Practical', tier: 'AS', duration: '2 hrs', marks: '40' },
      { label: 'Paper 4 · A Level Structured', tier: 'A2', duration: '2 hrs', marks: '100' },
      { label: 'Paper 5 · Planning & Analysis', tier: 'A2', duration: '1 hr 15 min', marks: '30' },
    ],
    relatedCodes: ['0620', '9700', '9702'],
  },
  {
    code: '9702',
    title: 'AS & A Level Physics',
    shortTitle: 'A Level Physics',
    group: 'AS & A Level',
    yearRange: 'Years 12–13',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Revise Cambridge 9702 AS & A Level Physics with separated AS/A2 topics, live wave superposition visualizers, isolated Papers 1–5, and diagnostic progress tracking.',
    weeklyHours: 6,
    topics: ['Kinematics & Dynamics (AS)', 'Waves & Superposition (AS)', 'Electricity & D.C. Circuits (AS)', 'Oscillations & SHM (A2)', 'Quantum & Nuclear Physics (A2)'],
    keySkills: ['Uncertainty propagation', 'Vector resolution', 'Oscillation & field equations', 'Paper 5 log-log graphs'],
    papers: [
      { label: 'Paper 1 · AS Multiple Choice', tier: 'AS', duration: '1 hr 15 min', marks: '40' },
      { label: 'Paper 2 · AS Structured', tier: 'AS', duration: '1 hr 15 min', marks: '60' },
      { label: 'Paper 3 · Advanced Practical', tier: 'AS', duration: '2 hrs', marks: '40' },
      { label: 'Paper 4 · A Level Structured', tier: 'A2', duration: '2 hrs', marks: '100' },
      { label: 'Paper 5 · Planning & Analysis', tier: 'A2', duration: '1 hr 15 min', marks: '30' },
    ],
    relatedCodes: ['0625', '9701', '9709'],
  },
  {
    code: '9709',
    title: 'AS & A Level Mathematics',
    shortTitle: 'A Level Maths',
    group: 'AS & A Level',
    yearRange: 'Years 12–13',
    examSeries: 'May/June & Oct/Nov',
    description:
      'Complete Cambridge 9709 AS & A Level Mathematics revision with isolated Pure 1/2/3, Mechanics, and Probability & Statistics 1/2 papers plus mastery heatmaps.',
    weeklyHours: 7,
    topics: ['Quadratics & Discriminant (P1)', 'Coordinate Geometry & Calculus (P1/P2)', 'Differentiation & Integration (P3)', 'Kinematics & Forces (Mechanics)', 'Normal & Binomial Distributions (S1/S2)'],
    keySkills: ['Calculus & integration', 'Coordinate geometry', 'Forces & kinematics', 'Probability distributions'],
    papers: [
      { label: 'Paper 1 · Pure Mathematics 1', tier: 'AS', duration: '1 hr 50 min', marks: '75' },
      { label: 'Paper 2 · Pure Mathematics 2', tier: 'AS', duration: '1 hr 15 min', marks: '50' },
      { label: 'Paper 3 · Pure Mathematics 3', tier: 'A2', duration: '1 hr 50 min', marks: '75' },
      { label: 'Paper 4 · Mechanics', tier: 'AS/A2', duration: '1 hr 15 min', marks: '50' },
      { label: 'Paper 5 · Prob. & Statistics 1', tier: 'AS/A2', duration: '1 hr 15 min', marks: '50' },
      { label: 'Paper 6 · Prob. & Statistics 2', tier: 'A2', duration: '1 hr 15 min', marks: '50' },
    ],
    relatedCodes: ['0580', '9702', '9701'],
  },
];

export function getSeoSyllabus(code: string): SeoSyllabus | undefined {
  return SEO_SYLLABUSES.find((s) => s.code === code);
}