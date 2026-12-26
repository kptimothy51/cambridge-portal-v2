import type { SeedTier, SeedTopic } from './seed-0580';

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(
  prefix: 'as-level:9709' | 'a-level:9709',
  groups: Array<[num: number, name: string, rows: RawRow[]]>
): SeedTopic[] {
  return groups.map(([num, name, rows]) => ({
    id: `${prefix}:topic-${num}`,
    title: `Paper ${num} - ${name}`,
    outcomes: rows.map(([subtopic, tier, text], idx) => ({
      id: `${prefix}:p${num}-lo-${idx + 1}`,
      subtopic,
      tier,
      text,
    })),
  }));
}

const PURE_1: [number, string, RawRow[]] = [
  1,
  'Pure Mathematics 1',
  [
    ['1.1 Quadratics', 'Core', 'Complete the square for ax^2 + bx + c; find and use the discriminant; solve quadratic equations and inequalities; solve one linear and one quadratic simultaneous pair by substitution; solve equations quadratic in a function of x.'],
    ['1.2 Functions', 'Core', 'Use function, domain, range, one-one, inverse and composite function concepts; find ranges, compositions gf (range of f inside domain of g) and inverses with y = x reflection; apply translations, reflections and stretches.'],
    ['1.3 Coordinate geometry', 'Core', 'Find straight-line equations in y = mx + c, y - y1 = m(x - x1) and ax + by + c = 0 forms; use circle equation (x - a)^2 + (y - b)^2 = r^2 and expanded form; solve line-circle problems using geometry and intersections.'],
    ['1.4 Circular measure', 'Core', 'Understand radians and convert between radians and degrees; use arc length s = r*theta and sector area A = (1/2)r^2*theta with triangle calculations.'],
    ['1.5 Trigonometry', 'Core', 'Sketch/use sin, cos and tan graphs in degrees or radians; use exact values for 30, 45, 60 degrees and related angles; use principal inverse notations, sin/cos = tan and sin^2 + cos^2 = 1; solve equations on a given interval.'],
    ['1.6 Series', 'Core', 'Use binomial expansion of (a + b)^n for positive integer n with nCr and n!; recognise arithmetic and geometric progressions; use nth term, sum of n terms, convergence condition |r| < 1 and sum to infinity.'],
    ['1.7 Differentiation', 'Core', 'Understand gradient as limit of chord gradients and use first/second derivative notations; differentiate x^n (rational n), sums, multiples and composites (chain rule); find tangents, normals, connected rates of change and stationary points.'],
    ['1.8 Integration', 'Core', 'Integrate (ax + b)^n (rational n != -1), sums and multiples; evaluate constants of integration and definite integrals (including simple improper integrals); find bounded areas and volumes of revolution about an axis.'],
  ],
];

const PURE_2: [number, string, RawRow[]] = [
  2,
  'Pure Mathematics 2',
  [
    ['2.1 Algebra', 'Core', 'Understand |x|, sketch y = |ax + b| and solve modulus equations and inequalities; divide polynomials up to degree 4 by linear or quadratic polynomials; use the factor theorem and remainder theorem.'],
    ['2.2 Logarithmic and exponential functions', 'Core', 'Relate logarithms and indices and use laws of logarithms (excluding change of base); use e^x and ln x as inverse functions and their graphs; solve index equations/inequalities and reduce power/exponential models to linear form.'],
    ['2.3 Trigonometry', 'Core', 'Use sec, cosec and cot with sin, cos and tan graphs; use sec^2 = 1 + tan^2, cosec^2 = 1 + cot^2, compound-angle expansions, double-angle formulae, and R sin(theta +- alpha) / R cos(theta +- alpha) forms.'],
    ['2.4 Differentiation', 'Core', 'Differentiate e^x, ln x, sin x, cos x, tan x and composites; apply product and quotient rules; find and use first derivatives of parametric and implicit functions (including tangents and normals).'],
    ['2.5 Integration', 'Core', 'Integrate e^(ax + b), 1/(ax + b), sin(ax + b), cos(ax + b) and sec^2(ax + b); use trigonometric identities (such as double-angle formulae) to integrate; estimate definite integrals with the trapezium rule.'],
    ['2.6 Numerical solution of equations', 'Core', 'Locate roots approximately by graph or sign change; use notation for convergent sequences of approximations; use iterative formula x_(n+1) = F(x_n) to find a root to prescribed accuracy.'],
  ],
];

const PURE_3: [number, string, RawRow[]] = [
  3,
  'Pure Mathematics 3',
  [
    ['3.1 Algebra', 'Supplement', 'Sketch y = |ax + b| and solve modulus equations/inequalities; divide polynomials up to degree 4; apply factor/remainder theorems; decompose into partial fractions; expand (1 + x)^n for rational n and |x| < 1 with validity range.'],
    ['3.2 Logarithmic and exponential functions', 'Supplement', 'Use laws of logarithms (excluding change of base), inverse properties and graphs of e^x and ln x; solve index equations/inequalities; transform y = kx^n and y = k(a^x) into linear form.'],
    ['3.3 Trigonometry', 'Supplement', 'Use all six trigonometric functions and graphs; apply sec^2 = 1 + tan^2, cosec^2 = 1 + cot^2, compound-angle and double-angle identities, and harmonic R sin(theta +- alpha) / R cos(theta +- alpha) forms.'],
    ['3.4 Differentiation', 'Supplement', 'Differentiate e^x, ln x, sin x, cos x, tan x, tan^-1(x) and composites; use product and quotient rules; differentiate parametric and implicit equations (including tangents and normals).'],
    ['3.5 Integration', 'Supplement', "Integrate e^(ax + b), 1/(ax + b), sin(ax + b), cos(ax + b), sec^2(ax + b) and 1/(x^2 + a^2); use trig identities, partial fractions, k f'(x)/f(x), integration by parts and given substitutions."],
    ['3.6 Numerical solution of equations', 'Supplement', 'Locate roots approximately by graph or sign change; use convergent sequence notation; apply iteration x_(n+1) = F(x_n) to find a root to required accuracy (recognising when iteration may diverge).'],
    ['3.7 Vectors', 'Supplement', 'Use 2D and 3D column, i-j-k, displacement, position and unit vectors; find line equations r = a + tb; test parallel, intersecting and skew lines; use scalar product for angles and foot of perpendicular.'],
    ['3.8 Differential equations', 'Supplement', 'Formulate rate-of-change statements as differential equations; solve separable first-order differential equations to find general and particular solutions; interpret solutions in context.'],
    ['3.9 Complex numbers', 'Supplement', 'Use real/imaginary parts, modulus, argument and conjugate; operate in Cartesian (x + iy) and polar r(cos theta + i sin theta) = r e^(i*theta) forms; find conjugate roots and square roots; sketch Argand diagrams and loci.'],
  ],
];

const MECHANICS: [number, string, RawRow[]] = [
  4,
  'Mechanics',
  [
    ['4.1 Forces and equilibrium', 'Core', "Draw force diagrams, find components and resultants, resolve forces in equilibrium, model smooth vs rough contacts, use limiting friction F = mu*R or F <= mu*R, and apply Newton's third law."],
    ['4.2 Kinematics of motion in a straight line', 'Core', 'Distinguish scalar distance/speed from vector displacement/velocity/acceleration in 1D; interpret s-t and v-t graphs; apply Pure 1 calculus with respect to t and constant-acceleration formulae.'],
    ['4.3 Momentum', 'Core', 'Use 1D linear momentum as a vector quantity and apply conservation of linear momentum to direct impacts of two bodies (including coalescence).'],
    ['4.4 Newton\'s laws of motion', 'Core', "Apply Newton's laws to constant-mass particles under constant forces (friction, tension, thrust), use W = mg (with g = 10 m s^-2), and solve vertical, inclined-plane and connected-particle problems."],
    ['4.5 Energy, work and power', 'Core', 'Calculate work done W = Fd cos(theta), gravitational potential and kinetic energy, work-energy principle / conservation of energy, and power P = W/t and P = Fv.'],
  ],
];

const PROB_STATS_1: [number, string, RawRow[]] = [
  5,
  'Probability & Statistics 1',
  [
    ['5.1 Representation of data', 'Core', 'Choose and evaluate data displays; draw/interpret stem-and-leaf (including back-to-back), box-and-whisker, histogram and cumulative frequency graphs; compute mean, median, mode, range, IQR and standard deviation (including coded totals).'],
    ['5.2 Permutations and combinations', 'Core', 'Understand permutations and combinations for selections, and solve line arrangement problems involving repeated items and adjacency restrictions (excluding circular arrangements).'],
    ['5.3 Probability', 'Core', 'Evaluate probabilities by enumeration, permutations or combinations; use addition/multiplication rules, mutually exclusive and independent tests P(A and B) = P(A)P(B), and conditional probability P(A|B).'],
    ['5.4 Discrete random variables', 'Core', 'Construct probability distribution tables and compute E(X) and Var(X); recognise and use binomial B(n, p) and geometric Geo(p) probability, expectation and variance formulae.'],
    ['5.5 The normal distribution', 'Core', 'Model continuous variables with X ~ N(mu, sigma^2), standardise Z = (X - mu)/sigma with tables to find probabilities or parameters, and use normal approximation to binomial (np > 5, nq > 5) with continuity correction.'],
  ],
];

const PROB_STATS_2: [number, string, RawRow[]] = [
  6,
  'Probability & Statistics 2',
  [
    ['6.1 The Poisson distribution', 'Supplement', 'Calculate probabilities for Po(lambda) with mean and variance lambda; model random events; approximate binomial by Poisson (n > 50, np < 5) and Poisson by normal (lambda > 15) with continuity correction.'],
    ['6.2 Linear combinations of random variables', 'Supplement', 'Use E(aX + b), Var(aX + b), E(aX + bY) and Var(aX + bY) for independent X, Y, plus closure of independent normal and Poisson combinations.'],
    ['6.3 Continuous random variables', 'Supplement', 'Use probability density functions over a single interval (including infinite domains) to calculate probabilities, median/percentiles, mean and variance.'],

['6.4 Sampling and estimation', 'Supplement', 'Distinguish sample vs population and randomness; use E(X_bar) = mu, Var(X_bar) = sigma^2/n and Central Limit Theorem; calculate unbiased mean/variance estimates and confidence intervals for mean and large-sample proportion.'],
['6.5 Hypothesis tests', 'Supplement', 'Run one- and two-tailed hypothesis tests for single binomial/Poisson observations (exact or normal approx.) and population means (known variance or large sample); calculate Type I and Type II error probabilities.'],
],
];
export const AS_9709_TOPICS: SeedTopic[] = buildTopics('as-level:9709', [
PURE_1,
PURE_2,
MECHANICS,
PROB_STATS_1,
]);
export const A_LEVEL_9709_TOPICS: SeedTopic[] = buildTopics('a-level:9709', [
PURE_3,
MECHANICS,
PROB_STATS_1,
PROB_STATS_2,
]);