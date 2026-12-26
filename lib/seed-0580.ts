export type SeedTier = 'Core' | 'Supplement';

export interface SeedOutcome {
  id: string;
  subtopic: string;
  tier: SeedTier;
  text: string;
}

export interface SeedTopic {
  id: string;
  title: string;
  outcomes: SeedOutcome[];
}

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(groups: Array<[num: number, name: string, rows: RawRow[]]>): SeedTopic[] {
  return groups.map(([num, name, rows]) => ({
    id: `igcse:0580:topic-${num}`,
    title: `Topic ${num} · ${name}`,
    outcomes: rows.map(([subtopic, tier, text], idx) => ({
      id: `igcse:0580:t${num}-lo-${idx + 1}`,
      subtopic,
      tier,
      text,
    })),
  }));
}

export const IGCSE_0580_TOPICS: SeedTopic[] = buildTopics([
  [
    1,
    'Number',
    [
      ['1.1 Types of number', 'Core', 'Identify and use natural numbers, integers, prime, square and cube numbers, common factors, common multiples, rational and irrational numbers, and reciprocals (C1.1).'],
      ['1.1 Types of number', 'Supplement', 'Identify and use natural numbers, integers, prime, square and cube numbers, common factors, common multiples, rational and irrational numbers, and reciprocals (E1.1).'],
      ['1.2 Sets', 'Core', 'Understand and use set language, notation (n(A), A′, universal set, union, intersection) and Venn diagrams limited to two sets (C1.2).'],
      ['1.2 Sets', 'Supplement', 'Understand and use full set language, notation (including element, empty set, subset) and Venn diagrams limited to two or three sets (E1.2).'],
      ['1.3 Powers and roots', 'Core', 'Calculate with squares, square roots, cubes, cube roots, and other powers and roots of numbers (C1.3).'],
      ['1.3 Powers and roots', 'Supplement', 'Calculate with squares, square roots, cubes, cube roots, and other powers and roots of numbers (E1.3).'],
      ['1.4 Fractions, decimals and percentages', 'Core', 'Use proper/improper fractions, mixed numbers, decimals and percentages, and convert between equivalent forms without recurring decimal notation (C1.4).'],
      ['1.4 Fractions, decimals and percentages', 'Supplement', 'Use and convert between fractions, decimals and percentages, including recurring decimal notation and recurring-decimal-to-fraction conversions (E1.4).'],
      ['1.5 Ordering', 'Core', 'Order quantities by magnitude using =, ≠, >, <, ≥ and ≤ (C1.5).'],
      ['1.5 Ordering', 'Supplement', 'Order quantities by magnitude using =, ≠, >, <, ≥ and ≤ (E1.5).'],
      ['1.6 The four operations', 'Core', 'Use the four operations with integers, fractions and decimals, including correct order of operations and brackets (C1.6).'],
      ['1.6 The four operations', 'Supplement', 'Use the four operations with integers, fractions and decimals, including correct order of operations and brackets (E1.6).'],
      ['1.7 Indices I', 'Core', 'Understand and use positive, zero and negative integer indices and the rules of indices (C1.7).'],
      ['1.7 Indices I', 'Supplement', 'Understand and use positive, zero, negative and fractional indices and the rules of indices (E1.7).'],
      ['1.8 Standard form', 'Core', 'Use standard form A × 10^n (1 ≤ A < 10), convert into/out of standard form, and calculate with standard form on Paper 3 (C1.8).'],
      ['1.8 Standard form', 'Supplement', 'Use standard form A × 10^n (1 ≤ A < 10), convert into/out of standard form, and calculate with standard form (E1.8).'],
      ['1.9 Estimation', 'Core', 'Round values to specified decimal places or significant figures, estimate calculations, and round sensibly in context (C1.9).'],
      ['1.9 Estimation', 'Supplement', 'Round values to specified decimal places or significant figures, estimate calculations, and round sensibly in context (E1.9).'],
      ['1.10 Limits of accuracy', 'Core', 'Give upper and lower bounds for data rounded to a specified accuracy (C1.10).'],
      ['1.10 Limits of accuracy', 'Supplement', 'Give upper and lower bounds for rounded data and for results of calculations using rounded data (E1.10).'],
      ['1.11 Ratio and proportion', 'Core', 'Simplify ratios, divide a quantity in a given ratio, and use proportional reasoning in context (C1.11).'],
      ['1.11 Ratio and proportion', 'Supplement', 'Simplify ratios, divide a quantity in a given ratio, and use proportional reasoning in context (E1.11).'],
      ['1.12 Rates', 'Core', 'Use common rates (pay, exchange rates, flow, fuel), given-formula rates (pressure, density, population density), and average speed (C1.12).'],
      ['1.12 Rates', 'Supplement', 'Use common rates, given-formula rates (pressure, density, population density), and solve average speed problems (E1.12).'],
      ['1.13 Percentages', 'Core', 'Calculate percentages of quantities, percentage change, and simple and compound interest (C1.13).'],
      ['1.13 Percentages', 'Supplement', 'Calculate percentages, repeated percentage change, simple and compound interest, and reverse percentages (E1.13).'],
      ['1.14 Using a calculator', 'Core', 'Use a calculator efficiently, enter values appropriately, and interpret displays accurately (C1.14, Paper 3 only).'],
      ['1.14 Using a calculator', 'Supplement', 'Use a calculator efficiently, enter values appropriately, and interpret displays accurately (E1.14, Paper 4 only).'],
      ['1.15 Time', 'Core', 'Calculate with time units, 12-hour and 24-hour clocks, timetables, and time zones (C1.15).'],
      ['1.15 Time', 'Supplement', 'Calculate with time units, 12-hour and 24-hour clocks, timetables, and time zones (E1.15).'],
      ['1.16 Money', 'Core', 'Calculate with money and convert from one currency to another (C1.16).'],
      ['1.16 Money', 'Supplement', 'Calculate with money and convert from one currency to another (E1.16).'],
      ['1.17 Exponential growth and decay', 'Supplement', 'Use exponential growth and decay such as depreciation and population change (E1.17).'],
      ['1.18 Surds', 'Supplement', 'Understand and simplify surd expressions and rationalise denominators (E1.18).'],
    ],
  ],
  [
    2,
    'Algebra and graphs',
    [
      ['2.1 Introduction to algebra', 'Core', 'Use letters to represent generalised numbers and substitute numbers into expressions and formulas (C2.1).'],
      ['2.1 Introduction to algebra', 'Supplement', 'Use letters to represent generalised numbers and substitute numbers into expressions and formulas (E2.1).'],
      ['2.2 Algebraic manipulation', 'Core', 'Collect like terms, expand products (including two brackets in one variable), and factorise common factors (C2.2).'],
      ['2.2 Algebraic manipulation', 'Supplement', 'Simplify expressions, expand multiple brackets, factorise grouping/difference of squares/quadratics/cubics, and complete the square (E2.2).'],
      ['2.3 Algebraic fractions', 'Supplement', 'Add, subtract, multiply and divide algebraic fractions, and factorise to simplify rational expressions (E2.3).'],
      ['2.4 Indices II', 'Core', 'Understand and use positive, zero and negative indices and rules of indices with algebraic terms (C2.4).'],
      ['2.4 Indices II', 'Supplement', 'Understand and use positive, zero, negative and fractional indices and rules of indices with algebraic terms (E2.4).'],
      ['2.5 Equations', 'Core', 'Construct expressions/equations, solve linear and simultaneous linear equations, and rearrange simple formulas (C2.5).'],
      ['2.5 Equations', 'Supplement', 'Solve linear, fractional, simultaneous (linear and linear/non-linear) and quadratic equations, and rearrange complex formulas (E2.5).'],
      ['2.6 Inequalities', 'Core', 'Represent and interpret inequalities, including open and closed circles on a number line (C2.6).'],
      ['2.6 Inequalities', 'Supplement', 'Solve linear inequalities and represent or list two-variable linear inequalities graphically using dashed/solid lines and shading (E2.6).'],
      ['2.7 Sequences', 'Core', 'Continue sequences, recognise term-to-term rules, and find nth terms of linear, simple quadratic and simple cubic sequences (C2.7).'],
      ['2.7 Sequences', 'Supplement', 'Continue and find nth terms of linear, quadratic, cubic and exponential sequences and combinations (E2.7).'],
      ['2.8 Proportion', 'Supplement', 'Express direct and inverse proportion algebraically (linear, square, square root, cube, cube root) to find unknowns (E2.8).'],
      ['2.9 Graphs in practical situations', 'Core', 'Draw, use and interpret travel graphs, conversion graphs and practical graphs (C2.9).'],
      ['2.9 Graphs in practical situations', 'Supplement', 'Interpret travel/kinematics graphs, tangent gradients, acceleration/deceleration, and area under linear speed-time sections (E2.9).'],
      ['2.10 Graphs of functions', 'Core', 'Construct tables, draw and interpret linear, quadratic and a/x graphs, and solve equations graphically (C2.10).'],
      ['2.10 Graphs of functions', 'Supplement', 'Draw and interpret sums of ax^n (n = -2, -1, -1/2, 0, 1/2, 1, 2, 3) and ab^x + c, solve graphically, and model growth/decay (E2.10).'],
      ['2.11 Sketching curves', 'Core', 'Recognise, sketch and interpret linear and quadratic graphs using roots and symmetry (C2.11).'],
      ['2.11 Sketching curves', 'Supplement', 'Recognise, sketch and interpret linear, quadratic, cubic, reciprocal and exponential graphs including turning points and asymptotes (E2.11).'],
      ['2.12 Differentiation', 'Supplement', 'Estimate gradients via tangents, differentiate sums of ax^n, find stationary points, and classify maxima/minima (E2.12).'],
      ['2.13 Functions', 'Supplement', 'Use function notation, domain and range, inverse functions f^-1(x), and composite functions gf(x) (E2.13).'],
    ],
  ],
  [
    3,
    'Coordinate geometry',
    [
      ['3.1 Coordinates', 'Core', 'Use and interpret Cartesian coordinates in two dimensions (C3.1).'],
      ['3.1 Coordinates', 'Supplement', 'Use and interpret Cartesian coordinates in two dimensions (E3.1).'],

['3.2 Drawing linear graphs', 'Core', 'Draw straight-line graphs from equations in the form y = mx + c or tables of values (C3.2).'],
['3.2 Drawing linear graphs', 'Supplement', 'Draw straight-line graphs from equations such as y = mx + c and ax + by = c (E3.2).'],
['3.3 Gradient of linear graphs', 'Core', 'Find the gradient of a straight line from a grid (C3.3).'],
['3.3 Gradient of linear graphs', 'Supplement', 'Find the gradient of a straight line from a grid or from the coordinates of two points (E3.3).'],
['3.4 Length and midpoint', 'Supplement', 'Calculate the length and midpoint coordinates of a line segment (E3.4).'],
['3.5 Equations of linear graphs', 'Core', 'Interpret and obtain equations of straight lines in the forms y = mx + c and x = k (C3.5).'],
['3.5 Equations of linear graphs', 'Supplement', 'Interpret and obtain equations of straight lines in the forms ax + by = c, y = mx + c and x = k (E3.5).'],
['3.6 Parallel lines', 'Core', 'Find the gradient and equation of a straight line parallel to a given line (C3.6).'],
['3.6 Parallel lines', 'Supplement', 'Find the gradient and equation of a straight line parallel to a given line (E3.6).'],
['3.7 Perpendicular lines', 'Supplement', 'Find the gradient and equation of a straight line perpendicular to a given line, including perpendicular bisectors (E3.7).'],
],
],
[
4,
'Geometry',
[
['4.1 Geometrical terms', 'Core', 'Use vocabulary for points, lines, angles, triangles, quadrilaterals, polygons, nets, simple solids (excluding hemisphere) and circles (C4.1).'],
['4.1 Geometrical terms', 'Supplement', 'Use full vocabulary including plane, perpendicular bisector, hemisphere, frustum, and major/minor arcs (E4.1).'],
['4.2 Geometrical constructions', 'Core', 'Measure/draw lines and angles, construct triangles from three side lengths with ruler and compasses, and draw/use nets (C4.2).'],
['4.2 Geometrical constructions', 'Supplement', 'Measure/draw lines and angles, construct triangles from three side lengths with ruler and compasses, and draw/use nets (E4.2).'],
['4.3 Scale drawings', 'Core', 'Draw and interpret scale drawings and three-figure bearings measured clockwise from north (C4.3).'],
['4.3 Scale drawings', 'Supplement', 'Draw and interpret scale drawings and three-figure bearings measured clockwise from north (E4.3).'],
['4.4 Similarity', 'Core', 'Calculate lengths of similar shapes (C4.4).'],
['4.4 Similarity', 'Supplement', 'Use length, area and volume scale factors for similar shapes and solids, and explain triangle similarity (E4.4).'],
['4.5 Symmetry', 'Core', 'Recognise line symmetry and order of rotational symmetry in two dimensions (C4.5).'],
['4.5 Symmetry', 'Supplement', 'Recognise 2D line/rotational symmetry and 3D symmetry planes/axes of prisms, cylinders, pyramids and cones (E4.5).'],
['4.6 Angles', 'Core', 'Calculate unknown angles with reasons using point/line/triangle/quadrilateral, parallel lines, and regular polygons (C4.6).'],
['4.6 Angles', 'Supplement', 'Calculate unknown angles with reasons using point/line/triangle/quadrilateral, parallel lines, and regular/irregular polygons (E4.6).'],
['4.7 Circle theorems I', 'Core', 'Use angle in a semicircle = 90° and angle between tangent and radius = 90° with reasons (C4.7).'],
['4.7 Circle theorems I', 'Supplement', 'Use semicircle, tangent-radius, centre-circumference, same segment, cyclic quadrilateral and alternate segment theorems (E4.7).'],
['4.8 Circle theorems II', 'Supplement', 'Use equal chords equidistant from centre, perpendicular bisector of chord through centre, and equal tangents from external point (E4.8).'],
],
],
[
5,
'Mensuration',
[
['5.1 Units of measure', 'Core', 'Use and convert metric units of mass, length, area, volume and capacity (C5.1).'],
['5.1 Units of measure', 'Supplement', 'Use and convert metric units of mass, length, area, volume and capacity (E5.1).'],
['5.2 Area and perimeter', 'Core', 'Calculate perimeter and area of rectangles, triangles, parallelograms and trapezia (C5.2).'],
['5.2 Area and perimeter', 'Supplement', 'Calculate perimeter and area of rectangles, triangles, parallelograms and trapezia (E5.2).'],
['5.3 Circles, arcs and sectors', 'Core', 'Calculate circumference/area of circles and arc length/sector area where sector angle is a factor of 360° (C5.3).'],
['5.3 Circles, arcs and sectors', 'Supplement', 'Calculate circumference/area of circles and arc length/sector area for minor and major sectors (E5.3).'],
['5.4 Surface area and volume', 'Core', 'Calculate surface area and volume of cuboids, prisms, cylinders, spheres, pyramids and cones (C5.4).'],
['5.4 Surface area and volume', 'Supplement', 'Calculate surface area and volume of cuboids, prisms, cylinders, spheres, pyramids and cones (E5.4).'],
['5.5 Compound shapes and parts of shapes', 'Core', 'Calculate perimeter, area, surface area and volume of compound shapes/solids and parts of shapes/solids (C5.5).'],
['5.5 Compound shapes and parts of shapes', 'Supplement', 'Calculate perimeter, area, surface area and volume of compound shapes/solids and parts such as frustums (E5.5).'],
],
],
[
6,
'Trigonometry',
[
['6.1 Pythagoras’ theorem', 'Core', 'Know and use Pythagoras’ theorem (C6.1).'],
['6.1 Pythagoras’ theorem', 'Supplement', 'Know and use Pythagoras’ theorem (E6.1).'],
['6.2 Right-angled triangles', 'Core', 'Use sine, cosine and tangent ratios in right-angled triangles and solve 2D problems including bearings (C6.2).'],
['6.2 Right-angled triangles', 'Supplement', 'Use sine, cosine, tangent, shortest perpendicular distance, and angles of elevation and depression in 2D (E6.2).'],
['6.3 Exact trigonometric values', 'Supplement', 'Know exact values of sin x and cos x for 0°, 30°, 45°, 60°, 90°, and tan x for 0°, 30°, 45°, 60° (E6.3).'],
['6.4 Trigonometric functions', 'Supplement', 'Recognise/sketch y = sin x, cos x, tan x and solve trigonometric equations for 0° ≤ x ≤ 360° (E6.4).'],
['6.5 Non-right-angled triangles', 'Supplement', 'Use the sine rule (including ambiguous case), cosine rule, and area = (1/2)ab sin C (E6.5).'],
['6.6 Pythagoras’ theorem and trigonometry in 3D', 'Supplement', 'Solve 3D problems using Pythagoras’ theorem and trigonometry, including angles between a line and a plane (E6.6).'],
],
],
[
7,
'Transformations and vectors',
[
['7.1 Transformations', 'Core', 'Recognise, describe and draw single reflections (horizontal/vertical), 90°-multiple rotations, positive/fractional enlargements, and vector translations (C7.1).'],
['7.1 Transformations', 'Supplement', 'Recognise, describe and draw single or combined reflections, 90°-multiple rotations, positive/fractional/negative enlargements, and translations (E7.1).'],
['7.2 Vectors in two dimensions', 'Supplement', 'Describe translations using column vectors, AB or a, add/subtract vectors, and multiply by a scalar (E7.2).'],
['7.3 Magnitude of a vector', 'Supplement', 'Calculate the magnitude of a 2D column vector as sqrt(x^2 + y^2) using modulus notation (E7.3).'],
['7.4 Vector geometry', 'Supplement', 'Use directed segments, position vectors, and coplanar vector sums/differences to prove parallel/collinear points and solve ratio problems (E7.4).'],
],
],
[
8,
'Probability',
[
['8.1 Introduction to probability', 'Core', 'Use the 0 to 1 probability scale, find single-event probabilities, and use P(not occurring) = 1 − P(occurring) (C8.1).'],
['8.1 Introduction to probability', 'Supplement', 'Use the 0 to 1 scale, probability notation P(A) and P(A′), and single-event probabilities (E8.1).'],
['8.2 Relative and expected frequencies', 'Core', 'Use relative frequency to estimate probability, calculate expected frequencies, and understand fair, bias and random (C8.2).'],
['8.2 Relative and expected frequencies', 'Supplement', 'Use relative frequency to estimate probability, calculate expected frequencies, and understand fair, bias and random (E8.2).'],
['8.3 Probability of combined events', 'Core', 'Calculate combined event probabilities with replacement using sample space, two-set Venn, and tree diagrams (C8.3).'],
['8.3 Probability of combined events', 'Supplement', 'Calculate combined event probabilities with or without replacement using sample space, Venn, and tree diagrams (E8.3).'],
['8.4 Conditional probability', 'Supplement', 'Calculate conditional probability using Venn diagrams, tree diagrams and tables without P(A|B) notation (E8.4).'],
],
],
[
9,
'Statistics',
[
['9.1 Classifying statistical data', 'Core', 'Classify and tabulate statistical data such as tally tables and two-way tables (C9.1).'],
['9.1 Classifying statistical data', 'Supplement', 'Classify and tabulate statistical data such as tally tables and two-way tables (E9.1).'],
['9.2 Interpreting statistical data', 'Core', 'Read, interpret, compare data sets, and appreciate restrictions on drawing conclusions (C9.2).'],
['9.2 Interpreting statistical data', 'Supplement', 'Read, interpret, compare averages/spread across data sets, and appreciate restrictions on conclusions (E9.2).'],
['9.3 Averages and range', 'Core', 'Calculate mean, median, mode and range for ungrouped lists or frequency tables (C9.3).'],
['9.3 Averages and range', 'Supplement', 'Calculate mean, median, mode, quartiles, range and IQR for individual data, plus estimated mean and modal class for grouped data (E9.3).'],
['9.4 Statistical charts and diagrams', 'Core', 'Draw and interpret bar charts (including composite/dual), pie charts, pictograms, ordered stem-and-leaf diagrams, and frequency distributions (C9.4).'],
['9.4 Statistical charts and diagrams', 'Supplement', 'Draw and interpret bar charts (including composite/dual), pie charts, pictograms, ordered stem-and-leaf diagrams, and frequency distributions (E9.4).'],
['9.5 Scatter diagrams', 'Core', 'Draw and interpret scatter diagrams, identify positive/negative/zero correlation, and draw/use a line of best fit by eye (C9.5).'],
['9.5 Scatter diagrams', 'Supplement', 'Draw and interpret scatter diagrams, identify positive/negative/zero correlation, and draw/use a line of best fit by eye (E9.5).'],
['9.6 Cumulative frequency diagrams', 'Supplement', 'Draw and interpret cumulative frequency tables/diagrams and estimate median, percentiles, quartiles and IQR (E9.6).'],
['9.7 Histograms', 'Supplement', 'Draw and interpret histograms using frequency density = frequency ÷ class width (E9.7).'],
],
],
]);