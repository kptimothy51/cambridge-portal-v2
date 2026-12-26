import type { SeedTier, SeedTopic } from './seed-0580';

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(
  prefix: 'as-level:9701' | 'a-level:9701',
  groups: Array<[num: number, name: string, rows: RawRow[]]>
): SeedTopic[] {
  return groups.map(([num, name, rows]) => ({
    id: `${prefix}:topic-${num}`,
    title: `Topic ${num} · ${name}`,
    outcomes: rows.map(([subtopic, tier, text], idx) => ({
      id: `${prefix}:t${num}-lo-${idx + 1}`,
      subtopic,
      tier,
      text,
    })),
  }));
}

export const AS_9701_TOPICS: SeedTopic[] = buildTopics('as-level:9701', [
  [
    1,
    'Atomic structure',
    [
      ['1.1 Particles in the atom and atomic radius', 'Core', 'Describe protons, neutrons and electrons (relative charges/masses), atomic/proton and mass/nucleon numbers, mass/charge distribution, electric-field deflection, ion/atom subatomic counts, and period/group atomic and ionic radius trends (1.1.1–1.1.7).'],
      ['1.2 Isotopes', 'Core', 'Define isotopes, use nuclide notation, and explain identical chemical properties vs differing physical properties (mass and density) (1.2.1–1.2.4).'],
      ['1.3 Electrons, energy levels and atomic orbitals', 'Core', 'Use shells, sub-shells, orbitals, principal quantum number n, ground state, s/p/d capacities, 1s–4p filling up to Kr (full, shorthand and electrons-in-boxes), s and p orbital shapes, and free radicals (1.3.1–1.3.9).'],
      ['1.4 Ionisation energy', 'Core', 'Define first ionisation energy, write successive IE equations, explain period/group and successive IE trends (nuclear charge, radius, shielding, spin-pair repulsion), and deduce configurations and group positions (1.4.1–1.4.8).'],
    ],
  ],
  [
    2,
    'Atoms, molecules and stoichiometry',
    [
      ['2.1 Relative masses of atoms and molecules', 'Core', 'Define unified atomic mass unit (1/12th of 12C) and define Ar, relative isotopic mass, Mr and relative formula mass (2.1.1–2.1.2).'],
      ['2.2 The mole and the Avogadro constant', 'Core', 'Define and use the term mole in terms of the Avogadro constant (2.2.1).'],
      ['2.3 Formulas', 'Core', 'Write ionic formulas (including NO3−, CO3^2−, SO4^2−, OH−, NH4+, Zn2+, Ag+, HCO3−, PO4^3−), balanced and ionic equations with state symbols, empirical/molecular formulas, and hydrated/anhydrous terms (2.3.1–2.3.5).'],
      ['2.4 Reacting masses and volumes (of solutions and gases)', 'Core', 'Perform mole calculations for reacting masses, percentage yield, gas volumes, solution volumes/concentrations, limiting/excess reagents, and stoichiometric relationships (2.4.1).'],
    ],
  ],
  [
    3,
    'Chemical bonding',
    [
      ['3.1 Electronegativity and bonding', 'Core', 'Define electronegativity, explain factors and period/group trends, and use Pauling electronegativity differences to predict ionic vs covalent bonding (3.1.1–3.1.4).'],
      ['3.2 Ionic bonding', 'Core', 'Define ionic bonding as electrostatic attraction between oppositely charged ions, including NaCl, MgO and CaF2 (3.2.1–3.2.2).'],
      ['3.3 Metallic bonding', 'Core', 'Define metallic bonding as electrostatic attraction between positive metal ions and delocalised electrons (3.3.1).'],
      ['3.4 Covalent bonding and coordinate (dative covalent) bonding', 'Core', 'Describe covalent bonding, Period 3 octet expansion (SO2, PCl5, SF6), coordinate bonding (NH4+, Al2Cl6), σ and π orbital overlap, sp/sp²/sp³ hybridisation, bond energy and bond length (3.4.1–3.4.3).'],
      ['3.5 Shapes of molecules', 'Core', 'State and explain VSEPR shapes and bond angles (BF3, CO2, CH4, NH3, H2O, SF6, PF5) and predict analogous molecules and ions (3.5.1–3.5.2).'],
      ['3.6 Intermolecular forces, electronegativity and bond properties', 'Core', 'Describe hydrogen bonding (including anomalous properties of water/ice), bond polarity and dipole moments, id-id (London) and pd-pd van der Waals forces, and compare with intramolecular bonds (3.6.1–3.6.4).'],
      ['3.7 Dot-and-cross diagrams', 'Core', 'Use dot-and-cross diagrams for ionic, covalent and coordinate bonding, including expanded-octet and odd-electron species (3.7.1).'],
    ],
  ],
  [
    4,
    'States of matter',
    [
      ['4.1 The gaseous state: ideal and real gases and pV = nRT', 'Core', 'Explain gas pressure via wall collisions, state ideal gas assumptions (zero particle volume, no intermolecular forces), and use pV = nRT including Mr determination (4.1.1–4.1.3).'],
      ['4.2 Bonding and structure', 'Core', 'Describe giant ionic, simple molecular (iodine, C60, ice), giant molecular (SiO2, graphite, diamond) and giant metallic (copper) lattices, and link structure/bonding to physical properties (4.2.1–4.2.3).'],
    ],
  ],
  [
    5,
    'Chemical energetics',
    [
      ['5.1 Enthalpy change, ΔH', 'Core', 'Distinguish exothermic vs endothermic ΔH, construct reaction pathway diagrams, define standard enthalpy changes (ΔHr, ΔHf, ΔHc, ΔHneut at 298 K and 101 kPa), use exact/average bond energies, and use q = mcΔT and ΔH = −mcΔT/n (5.1.1–5.1.7).'],
      ['5.2 Hess’s law', 'Core', 'Apply Hess’s law to construct simple energy cycles and calculate indirect enthalpy changes and bond-energy problems (5.2.1–5.2.2).'],
    ],
  ],
  [
    6,
    'Electrochemistry',
    [
      ['6.1 Redox processes: electron transfer and changes in oxidation number (oxidation state)', 'Core', 'Calculate oxidation numbers, balance equations using oxidation number changes, explain redox/oxidation/reduction/disproportionation, oxidising/reducing agents, and Roman numerals (6.1.1–6.1.5).'],
    ],
  ],
  [
    7,
    'Equilibria',
    [
      ['7.1 Chemical equilibria: reversible reactions, dynamic equilibrium', 'Core', 'Explain reversible reactions, closed-system dynamic equilibrium, Le Chatelier’s principle, Kc and Kp expressions and calculations (no quadratics), factors affecting K, and Haber/Contact conditions (7.1.1–7.1.10).'],
      ['7.2 Brønsted–Lowry theory of acids and bases', 'Core', 'Recall common acids and alkalis, Brønsted–Lowry theory, strong vs weak dissociation, pH comparisons, neutralisation, pH titration curves, and indicator selection (7.2.1–7.2.10).'],
    ],
  ],
  [
    8,
    'Reaction kinetics',
    [
      ['8.1 Rate of reaction', 'Core', 'Use rate of reaction, collision frequency and effective vs non-effective collisions to explain concentration/pressure effects and calculate rates from data (8.1.1–8.1.3).'],
      ['8.2 Effect of temperature on reaction rates and the concept of activation energy', 'Core', 'Define activation energy EA and use the Boltzmann distribution and effective collision frequency to explain temperature effects (8.2.1–8.2.3).'],
      ['8.3 Homogeneous and heterogeneous catalysts', 'Core', 'Explain catalysts providing an alternative mechanism of lower EA using the Boltzmann distribution and reaction pathway diagrams (8.3.1).'],
    ],
  ],
  [
    9,
    'The Periodic Table: chemical periodicity',
    [
      ['9.1 Periodicity of physical properties of the elements in Period 3', 'Core', 'Describe atomic/ionic radius, melting point and electrical conductivity variations across Period 3 and explain m.p./conductivity from structure and bonding (9.1.1–9.1.2).'],
      ['9.2 Periodicity of chemical properties of the elements in Period 3', 'Core', 'Write equations and explain reactions of Period 3 elements (with O2, Cl2, H2O), oxide/chloride oxidation numbers, reactions with water and pHs, acid/base/amphoteric behaviour, and bonding trends (9.2.1–9.2.7).'],
      ['9.3 Chemical periodicity of other elements', 'Core', 'Predict properties of elements in a given group and deduce unknown elements and Periodic Table positions from data (9.3.1–9.3.2).'],
    ],
  ],
  [
    10,
    'Group 2',
    [
      ['10.1 Similarities and trends in the properties of the Group 2 metals, magnesium to barium, and their compounds', 'Core', 'Write equations and describe trends for Mg–Ba elements (O2, H2O, dilute HCl/H2SO4), oxides/hydroxides/carbonates, nitrate/carbonate thermal decomposition stability, and hydroxide/sulfate solubilities (10.1.1–10.1.5).'],
    ],
  ],
  [
    11,
    'Group 17',
    [
      ['11.1 Physical properties of the Group 17 elements', 'Core', 'Describe colours and volatility trend of Cl2, Br2 and I2 (via id-id forces) and explain the trend in halogen bond strength (11.1.1–11.1.3).'],
      ['11.2 The chemical properties of the halogen elements and the hydrogen halides', 'Core', 'Describe relative oxidising power of halogens, reactions with hydrogen, and relative thermal stabilities of hydrogen halides from bond strengths (11.2.1–11.2.3).'],
      ['11.3 Some reactions of the halide ions', 'Core', 'Describe relative reducing power of halide ions and reactions with aqueous Ag+ followed by NH3(aq), and with concentrated H2SO4 (11.3.1–11.3.2).'],
      ['11.4 The reactions of chlorine', 'Core', 'Interpret chlorine disproportionation with cold and hot NaOH(aq) and explain water purification forming HOCl and ClO− (11.4.1–11.4.2).'],
    ],
  ],
  [
    12,
    'Nitrogen and sulfur',
    [
      ['12.1 Nitrogen and sulfur', 'Core', 'Explain N2 unreactivity (triple bond, non-polarity), NH3 Brønsted–Lowry basicity, NH4+ formation and displacement, NOx occurrences and catalytic removal, PAN photochemical smog, and direct/catalytic acid rain formation (12.1.1–12.1.5).'],
    ],
  ],
  [
    13,
    'An introduction to AS Level organic chemistry',
    [
      ['13.1 Formulas, functional groups and the naming of organic compounds', 'Core', 'Define hydrocarbon, use general/structural/displayed/skeletal formulas, apply systematic nomenclature up to C6 (6+6 for esters), and deduce molecular/empirical formulas (13.1.1–13.1.6).'],

['13.2 Characteristic organic reactions', 'Core', 'Use homologous series, saturated/unsaturated, homolytic/heterolytic fission, free-radical steps, nucleophile/electrophile, reaction types, [O]/[H], and curly-arrow mechanism terms (13.2.1–13.2.2).'],
['13.3 Shapes of organic molecules; σ and π bonds', 'Core', 'Describe straight-chain/branched/cyclic molecules, shapes/bond angles and σ/π arrangements for sp, sp² and sp³ carbons, and planarity (13.3.1–13.3.4).'],
['13.4 Isomerism: structural isomerism and stereoisomerism', 'Core', 'Describe chain, positional and functional-group isomerism, cis/trans alkene isomerism (restricted π-bond rotation), chiral centres and enantiomers, and deduce isomers (13.4.1–13.4.6).'],
],
],
[
14,
'Hydrocarbons',
[
['14.1 Alkanes', 'Core', 'Recall alkane production (hydrogenation, cracking), combustion, UV free-radical substitution mechanism (initiation, propagation, termination), cracking value, alkane unreactivity, and catalytic exhaust clean-up (14.1.1–14.1.6).'],
['14.2 Alkenes', 'Core', 'Recall alkene production (elimination, dehydration, cracking), electrophilic addition (H2, steam/H3PO4, HX, X2) and mechanism with carbocation inductive stability (Markovnikov), cold/hot acidified KMnO4 oxidation, addition polymerisation, and Br2(aq) test (14.2.1–14.2.5).'],
],
],
[
15,
'Halogen compounds',
[
['15.1 Halogenoalkanes', 'Core', 'Recall preparation (free-radical substitution, alkene addition, alcohol substitution with HX, KCl/conc. H2SO4 or H3PO4, PCl3/heat, PCl5 or SOCl2), 1°/2°/3° classification, nucleophilic substitution (NaOH(aq), KCN, NH3, AgNO3/ethanol), elimination, SN1/SN2 mechanisms, and C–X bond strength reactivity (15.1.1–15.1.7).'],
],
],
[
16,
'Hydroxy compounds',
[
['16.1 Alcohols', 'Core', 'Recall alcohol preparation and reactions (combustion, halogenation including KCl/conc. H2SO4 or H3PO4, PCl3/heat, PCl5, SOCl2, Na, acidified K2Cr2O7/KMnO4 distillation vs reflux, dehydration, esterification), 1°/2°/3° classification, alkaline I2(aq) test, and acidity vs water (16.1.1–16.1.5).'],
],
],
[
17,
'Carbonyl compounds',
[
['17.1 Aldehydes and ketones', 'Core', 'Recall preparation from 1°/2° alcohols, NaBH4/LiAlH4 reduction, HCN/KCN nucleophilic addition mechanism, 2,4-DNPH carbonyl test, Fehling’s/Tollens’ distinguishing tests, and alkaline I2(aq) test for CH3CO− (17.1.1–17.1.6).'],
],
],
[
18,
'Carboxylic acids and derivatives',
[
['18.1 Carboxylic acids', 'Core', 'Recall preparation (oxidation of 1° alcohols/aldehydes, nitrile and ester hydrolysis) and reactions with reactive metals, alkalis, carbonates, alcohols (conc. H2SO4) and LiAlH4 (18.1.1–18.1.2).'],
['18.2 Esters', 'Core', 'Recall ester condensation from alcohol + carboxylic acid (conc. H2SO4) and describe ester hydrolysis with dilute acid and dilute alkali (18.2.1–18.2.2).'],
],
],
[
19,
'Nitrogen compounds',
[
['19.1 Primary amines', 'Core', 'Recall production of primary amines from halogenoalkanes with ethanolic NH3 heated under pressure (19.1.1).'],
['19.2 Nitriles and hydroxynitriles', 'Core', 'Recall nitrile synthesis (halogenoalkane + ethanolic KCN/heat), hydroxynitrile synthesis (aldehyde/ketone + HCN/KCN/heat), and nitrile hydrolysis to carboxylic acids (19.2.1–19.2.3).'],
],
],
[
20,
'Polymerisation',
[
['20.1 Addition polymerisation', 'Core', 'Describe addition polymerisation (poly(ethene), PVC), deduce repeat units and monomers, and recognise disposal problems of poly(alkene)s (20.1.1–20.1.4).'],
],
],
[
21,
'Organic synthesis',
[
['21.1 Organic synthesis', 'Core', 'Identify functional groups and predict reactions in multi-functional molecules, devise multi-step AS synthetic routes, and analyse reaction types, reagents and by-products (21.1.1–21.1.3).'],
],
],
[
22,
'Analytical techniques',
[
['22.1 Infrared spectroscopy', 'Core', 'Analyse an infrared spectrum of a simple molecule to identify functional groups using Data section values (22.1.1).'],
['22.2 Mass spectrometry', 'Core', 'Analyse mass spectra (m/e, isotopic abundances), calculate Ar, deduce Mr from M+ peak, suggest simple fragments, use [M+1]+ formula for carbon count n, and identify Cl/Br from [M+2]+ peak (22.2.1–22.2.6).'],
],
],
]);
export const A_LEVEL_9701_TOPICS: SeedTopic[] = buildTopics('a-level:9701', [
[
23,
'Chemical energetics',
[
['23.1 Lattice energy and Born–Haber cycles', 'Supplement', 'Define ΔHat, lattice energy ΔHlatt and first electron affinity (Group 16/17 trends), construct/calculate Born–Haber cycles (+1/+2 cations, −1/−2 anions), and explain ionic charge/radius effects (23.1.1–23.1.5).'],
['23.2 Enthalpies of solution and hydration', 'Supplement', 'Define ΔHhyd and ΔHsol, construct and solve solution–lattice–hydration energy cycles, and explain ionic charge/radius effects on ΔHhyd (23.2.1–23.2.4).'],
['23.3 Entropy change, ΔS', 'Supplement', 'Define entropy S, predict/explain ΔS signs for state, temperature and gas-mole changes, and calculate ΔS° = ΣS°(products) − ΣS°(reactants) (23.3.1–23.3.3).'],
['23.4 Gibbs free energy change, ΔG', 'Supplement', 'State and calculate ΔG° = ΔH° − TΔS°, assess feasibility from the sign of ΔG, and predict temperature effects on feasibility (23.4.1–23.4.4).'],
],
],
[
24,
'Electrochemistry',
[
['24.1 Electrolysis', 'Supplement', 'Predict electrolysis products (state, E°, concentration), apply F = Le and Q = It to calculate liberated mass/volume, and describe electrolytic determination of L (24.1.1–24.1.4).'],
['24.2 Standard electrode potentials E°, standard cell potentials E°cell and the Nernst equation', 'Supplement', 'Define E° and E°cell, describe SHE and half-cell measurements, calculate E°cell, deduce polarity/electron flow/feasibility/redox strength, apply Nernst equation, and use ΔG° = −nE°cell F (24.2.1–24.2.10).'],
],
],
[
25,
'Equilibria',
[
['25.1 Acids and bases', 'Supplement', 'Identify conjugate acid–base pairs; define and calculate pH, Ka, pKa, Kw (strong/weak acids and strong alkalis); explain and calculate buffer pH (including blood HCO3−); use solubility product Ksp and the common ion effect (25.1.1–25.1.10).'],
['25.2 Partition coefficients', 'Supplement', 'Define, calculate and use partition coefficient Kpc and explain how solute/solvent polarity affects Kpc (25.2.1–25.2.3).'],
],
],
[
26,
'Reaction kinetics',
[
['26.1 Simple rate equations, orders of reaction and rate constants', 'Supplement', 'Use rate = k[A]^m[B]^n (m, n = 0, 1, 2), deduce orders from graphs/initial rates/half-life, use k = 0.693/t1/2 for first-order reactions, link mechanisms and RDS to rate equations, and explain temperature effects on k (26.1.1–26.1.6).'],
['26.2 Homogeneous and heterogeneous catalysts', 'Supplement', 'Describe heterogeneous catalysis (adsorption, bond weakening, desorption: Fe in Haber, Pd/Pt/Rh in converters) and homogeneous catalysis (NOx in SO2 oxidation, Fe2+/Fe3+ in I−/S2O8^2−) (26.2.1–26.2.3).'],
],
],
[
27,
'Group 2',
[
['27.1 Similarities and trends in the properties of the Group 2 metals, magnesium to barium, and their compounds', 'Supplement', 'Explain nitrate/carbonate thermal stability trends via ionic radius and anion polarisation, and explain hydroxide/sulfate solubility and ΔHsol trends via ΔHhyd vs ΔHlatt (27.1.1–27.1.2).'],
],
],
[
28,
'Chemistry of transition elements',
[
['28.1 General physical and chemical properties of the first row of transition elements, titanium to copper', 'Supplement', 'Define transition element (incomplete d orbitals in stable ions), sketch 3dxy and 3dz² orbitals, and explain variable oxidation states, catalysis, complex formation and colour (28.1.1–28.1.6).'],
['28.2 General characteristic chemical properties of the first set of transition elements, titanium to copper', 'Supplement', 'Describe monodentate, bidentate (en, C2O4^2−) and polydentate (EDTA4−) ligands, complex geometries and coordination numbers, Cu(II)/Co(II) ligand exchange, E° feasibility, and MnO4−/C2O4^2−, MnO4−/Fe2+ and Cu2+/I− titrations (28.2.1–28.2.10).'],
['28.3 Colour of complexes', 'Supplement', 'Explain octahedral (2 high, 3 low) and tetrahedral (3 high, 2 low) d-orbital splitting ΔE, light absorption and complementary colour, and ligand effects in Cu(II)/Co(II) complexes (28.3.1–28.3.5).'],
['28.4 Stereoisomerism in transition element complexes', 'Supplement', 'Describe cis/trans isomerism (square planar and octahedral) and optical isomerism (bidentate octahedral complexes), and deduce overall polarity (28.4.1–28.4.2).'],
['28.5 Stability constants, Kstab', 'Supplement', 'Define, write (omitting [H2O]) and calculate Kstab, and explain ligand exchange in terms of large Kstab values (28.5.1–28.5.4).'],
],
],
[
29,
'An introduction to A Level organic chemistry',
[
['29.1 Formulas, functional groups and the naming of organic compounds', 'Supplement', 'Interpret and name arenes, halogenoarenes, phenols, acyl chlorides, amines, amides and amino acids (aliphatic up to C6, 6+6 for esters/amides, and substituted benzenes) (29.1.1–29.1.4).'],
['29.2 Characteristic organic reactions', 'Supplement', 'Understand and use electrophilic substitution and addition–elimination mechanism terminology (29.2.1).'],
['29.3 Shapes of aromatic organic molecules; σ and π bonds', 'Supplement', 'Explain the shape of benzene and aromatic molecules via sp² hybridisation, σ bonds and a delocalised π system (29.3.1).'],
['29.4 Isomerism: optical', 'Supplement', 'Describe enantiomers, optical activity and racemic mixtures, rotation of plane-polarised light, and chirality in drug synthesis (biological activity, separation, chiral catalysts) (29.4.1–29.4.4).'],
],
],
[
30,
'Hydrocarbons',
[
['30.1 Arenes', 'Supplement', 'Describe benzene/methylbenzene reactions (Cl2/Br2 with AlCl3/AlBr3, nitration 25–60 °C, Friedel–Crafts alkylation/acylation, side-chain oxidation, hydrogenation), electrophilic substitution mechanism and aromatic stabilisation, side-chain vs ring halogenation, and directing effects (30.1.1–30.1.4).'],
],
],
[
31,
'Halogen compounds',
[
['31.1 Halogen compounds', 'Supplement', 'Recall halogenoarene preparation (Cl2/Br2 with AlCl3/AlBr3) and explain lower reactivity of halogenoarenes vs halogenoalkanes (chlorobenzene vs chloroethane) (31.1.1–31.1.2).'],
],
],
[
32,
'Hydroxy compounds',
[
['32.1 Alcohols', 'Supplement', 'Describe the reaction of alcohols with acyl chlorides to form esters, exemplified by ethyl ethanoate (32.1.1).'],
['32.2 Phenol', 'Supplement', 'Recall phenol synthesis via phenylamine diazonium salt (<10 °C then warm H2O), reactions (NaOH, Na, diazonium coupling, dilute HNO3, Br2(aq)), relative acidity (phenol > water > ethanol), reactivity vs benzene, and 2,4,6-directing effect (32.2.1–32.2.7).'],
],
],
[
33,
'Carboxylic acids and derivatives',
[
['33.1 Carboxylic acids', 'Supplement', 'Recall benzoic acid synthesis from alkylbenzenes, acyl chloride formation (PCl3/heat, PCl5, SOCl2), oxidation of HCOOH and HOOCCOOH, and relative acidities of carboxylic acids, phenols, alcohols and chloro-substituted acids (33.1.1–33.1.5).'],
['33.2 Esters', 'Supplement', 'Recall ester preparation from alcohols (or phenols) with acyl chlorides, including ethyl ethanoate and phenyl benzoate (33.2.1).'],
['33.3 Acyl chlorides', 'Supplement', 'Recall acyl chloride synthesis, describe room-temperature reactions with H2O, alcohols, phenol, NH3 and 1°/2° amines via addition–elimination mechanism, and compare hydrolysis ease (acyl > alkyl > aryl chlorides) (33.3.1–33.3.4).'],
],
],
[
34,
'Nitrogen compounds',
[
['34.1 Primary and secondary amines', 'Supplement', 'Recall amine synthesis (halogenoalkane + ethanolic NH3 or 1° amine under pressure, amide reduction with LiAlH4, nitrile reduction with LiAlH4 or H2/Ni), amide formation with acyl chlorides, and aqueous basicity (34.1.1–34.1.3).'],
['34.2 Phenylamine and azo compounds', 'Supplement', 'Describe phenylamine synthesis (nitration then hot Sn/conc. HCl then NaOH(aq)), Br2(aq) and diazotisation reactions, basicity order (ethylamine > ammonia > phenylamine), and azo dye coupling (34.2.1–34.2.4).'],
['34.3 Amides', 'Supplement', 'Recall amide synthesis from acyl chlorides + NH3 or 1° amines, describe acid/alkali hydrolysis and LiAlH4 reduction to amines, and explain why amides are much weaker bases than amines (34.3.1–34.3.3).'],
['34.4 Amino acids', 'Supplement', 'Describe amino acid acid/base properties, zwitterions and isoelectric point, peptide bond formation (di-/tripeptides), and electrophoresis at varying pHs (34.4.1–34.4.3).'],
],
],
[
35,
'Polymerisation',
[
['35.1 Condensation polymerisation', 'Supplement', 'Describe polyester and polyamide formation (including from amino acids) and deduce repeat units and monomers from polymer sections (35.1.1–35.1.4).'],
['35.2 Predicting the type of polymerisation', 'Supplement', 'Predict polymerisation type from monomers and deduce polymerisation type from a given polymer section (35.2.1–35.2.2).'],
['35.3 Degradable polymers', 'Supplement', 'Recognise inertness of poly(alkene)s, photodegradation of some polymers, and acidic/alkaline hydrolytic biodegradability of polyesters and polyamides (35.3.1–35.3.3).'],
],
],
[
36,
'Organic synthesis',
[
['36.1 Organic synthesis', 'Supplement', 'Identify functional groups and predict reactions in multi-functional molecules, devise multi-step A Level synthetic routes, and analyse reaction types, reagents and by-products (36.1.1–36.1.3).'],
],
],
[
37,
'Analytical techniques',
[
['37.1 Thin-layer chromatography', 'Supplement', 'Describe stationary/mobile phases, baseline, solvent front and Rf values, and explain Rf differences via stationary-phase adsorption and mobile-phase solubility (37.1.1–37.1.3).'],
['37.2 Gas/liquid chromatography', 'Supplement', 'Describe stationary/mobile phases and retention time, calculate percentage composition from chromatograms, and explain retention times via stationary-phase interaction (37.2.1–37.2.3).'],
['37.3 Carbon-13 NMR spectroscopy', 'Supplement', 'Analyse and interpret 13C NMR spectra to deduce carbon environments and structures, and predict/explain peak counts for a given molecule (37.3.1–37.3.2).'],
['37.4 Proton (1H) NMR spectroscopy', 'Supplement', 'Analyse and predict 1H NMR chemical shifts, relative peak areas and (n + 1) splitting patterns (singlet to multiplet), and describe TMS standard, deuterated solvents (CDCl3) and D2O exchange for O–H/N–H (37.4.1–37.4.5).'],
],
],
]);