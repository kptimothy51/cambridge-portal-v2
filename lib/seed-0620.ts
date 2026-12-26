import type { SeedTier, SeedTopic } from './seed-0580';

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(
  groups: Array<[num: number, name: string, rows: RawRow[]]>
): SeedTopic[] {
  return groups.map(([num, name, rows]) => ({
    id: `igcse:0620:topic-${num}`,
    title: `Topic ${num} · ${name}`,
    outcomes: rows.map(([subtopic, tier, text], idx) => ({
      id: `igcse:0620:t${num}-lo-${idx + 1}`,
      subtopic,
      tier,
      text,
    })),
  }));
}

export const IGCSE_0620_TOPICS: SeedTopic[] = buildTopics([
  [
    1,
    'States of matter',
    [
      ['1.1 Solids, liquids and gases', 'Core', 'State distinguishing properties of solids, liquids and gases; describe particle separation, arrangement and motion; describe melting, boiling, evaporating, freezing and condensing; describe effects of temperature and pressure on gas volume (1.1.1–1.1.4).'],
      ['1.1 Solids, liquids and gases', 'Supplement', 'Explain changes of state using kinetic particle theory (including heating and cooling curves) and explain temperature and pressure effects on gas volume (1.1.5–1.1.6).'],
      ['1.2 Diffusion', 'Core', 'Describe and explain diffusion in terms of kinetic particle theory (1.2.1).'],
      ['1.2 Diffusion', 'Supplement', 'Describe and explain the effect of relative molecular mass on the rate of diffusion of gases (1.2.2).'],
    ],
  ],
  [
    2,
    'Atoms, elements and compounds',
    [
      ['2.1 Elements, compounds and mixtures', 'Core', 'Describe the differences between elements, compounds and mixtures (2.1.1).'],
      ['2.2 Atomic structure and the Periodic Table', 'Core', 'Describe atomic structure (central nucleus of protons and neutrons, electrons in shells), relative charges and masses, proton and mass numbers, electronic configurations for Z = 1 to 20, and noble gas/group/period shell rules (2.2.1–2.2.6).'],
      ['2.3 Isotopes', 'Core', 'Define isotopes (same proton number, different neutron number) and interpret/use atomic and ion symbols such as 12C and 35Cl− (2.3.1–2.3.2).'],
      ['2.3 Isotopes', 'Supplement', 'State that isotopes have the same chemical properties due to identical electronic configuration, and calculate relative atomic mass from isotopic masses and abundances (2.3.3–2.3.4).'],
      ['2.4 Ions and ionic bonds', 'Core', 'Describe cation/anion formation, electrostatic attraction in ionic bonds, Group I–VII dot-and-cross diagrams, and high m.p./b.p. plus molten/aqueous conductivity (2.4.1–2.4.4).'],
      ['2.4 Ions and ionic bonds', 'Supplement', 'Describe giant ionic lattice structure, dot-and-cross diagrams between metals and non-metals, and explain melting/boiling points and conductivity from structure and bonding (2.4.5–2.4.7).'],
      ['2.5 Simple molecules and covalent bonds', 'Core', 'Describe shared electron pairs, dot-and-cross diagrams for H2, Cl2, H2O, CH4, NH3 and HCl, and low m.p./b.p. plus poor conductivity (2.5.1–2.5.3).'],
      ['2.5 Simple molecules and covalent bonds', 'Supplement', 'Describe dot-and-cross diagrams for CH3OH, C2H4, O2, CO2 and N2, and explain low m.p./b.p. via weak intermolecular forces and poor conductivity (2.5.4–2.5.5).'],
      ['2.6 Giant covalent structures', 'Core', 'Describe giant covalent structures of graphite and diamond and relate them to uses (graphite as lubricant/electrode, diamond in cutting tools) (2.6.1–2.6.2).'],
      ['2.6 Giant covalent structures', 'Supplement', 'Describe the giant covalent structure of silicon(IV) oxide (SiO2) and relate its similar properties to diamond (2.6.3–2.6.4).'],
      ['2.7 Metallic bonding', 'Supplement', 'Describe metallic bonding (positive ions in a giant lattice attracted to a sea of delocalised electrons) and explain electrical conductivity, malleability and ductility (2.7.1–2.7.2).'],
    ],
  ],
  [
    3,
    'Stoichiometry',
    [
      ['3.1 Formulae', 'Core', 'State formulae of named elements/compounds, define molecular formula, deduce simple formulae from models/diagrams, and construct word and symbol equations with state symbols (3.1.1–3.1.4).'],
      ['3.1 Formulae', 'Supplement', 'Define empirical formula, deduce ionic formulae from models/diagrams or ion charges, and construct/deduce balanced symbol and ionic equations with state symbols (3.1.5–3.1.8).'],
      ['3.2 Relative masses of atoms and molecules', 'Core', 'Describe relative atomic mass Ar (vs 1/12th of 12C), define relative molecular/formula mass Mr, and calculate simple reacting mass proportions without moles (3.2.1–3.2.3).'],
      ['3.3 The mole and the Avogadro constant', 'Core', 'State that concentration can be measured in g/dm³ or mol/dm³ (3.3.1).'],
      ['3.3 The mole and the Avogadro constant', 'Supplement', 'Use mol and Avogadro constant (6.02 × 10^23), amount = mass / molar mass, molar gas volume (24 dm³ at r.t.p.), limiting reactants, solution/titration calculations, empirical/molecular formulae, and percentage yield/composition/purity (3.3.2–3.3.8).'],
    ],
  ],
  [
    4,
    'Electrochemistry',
    [
      ['4.1 Electrolysis', 'Core', 'Define electrolysis, identify anode/cathode/electrolyte, predict molten binary products, identify inert-electrode products for molten PbBr2, conc. aq. NaCl and dilute H2SO4, and describe electroplating (4.1.1–4.1.7).'],
      ['4.1 Electrolysis', 'Supplement', 'Describe charge transfer (external electrons, electrode redox, ion movement), products for aq. CuSO4 (carbon vs copper electrodes) and dilute/conc. aqueous halides, and construct ionic half-equations (4.1.8–4.1.11).'],
      ['4.2 Hydrogen–oxygen fuel cells', 'Core', 'State that a hydrogen–oxygen fuel cell uses hydrogen and oxygen to produce electricity with water as the only chemical product (4.2.1).'],
      ['4.2 Hydrogen–oxygen fuel cells', 'Supplement', 'Describe advantages and disadvantages of hydrogen–oxygen fuel cells compared with gasoline/petrol engines in vehicles (4.2.2).'],
    ],
  ],
  [
    5,
    'Chemical energetics',
    [
      ['5.1 Exothermic and endothermic reactions', 'Core', 'State exothermic (transfers thermal energy out, temperature rises) and endothermic (takes thermal energy in, temperature falls) reactions and interpret reaction pathway diagrams (5.1.1–5.1.3).'],
      ['5.1 Exothermic and endothermic reactions', 'Supplement', 'Define enthalpy change ΔH (negative exothermic, positive endothermic) and activation energy Ea, draw/label pathway diagrams, explain bond breaking vs bond making, and calculate ΔH from bond energies (5.1.4–5.1.8).'],
    ],
  ],
  [
    6,
    'Chemical reactions',
    [
      ['6.1 Physical and chemical changes', 'Core', 'Identify physical and chemical changes and describe the differences between them (6.1.1).'],
      ['6.2 Rate of reaction', 'Core', 'Describe effects of concentration, gas pressure, solid surface area, temperature and catalysts (including enzymes); describe mass-change and gas-collection rate methods; interpret rate graphs (6.2.1–6.2.4).'],
      ['6.2 Rate of reaction', 'Supplement', 'Describe collision theory (particles per unit volume, collision frequency, kinetic energy, Ea), explain factor effects using collision theory, state catalysts lower Ea, and evaluate rate methods (6.2.5–6.2.8).'],
      ['6.3 Reversible reactions and equilibrium', 'Core', 'State reversible reactions (⇌) and describe heating hydrated / adding water to anhydrous copper(II) sulfate and cobalt(II) chloride (6.3.1–6.3.2).'],
      ['6.3 Reversible reactions and equilibrium', 'Supplement', 'State closed-system equilibrium conditions, predict/explain shifts with temperature/pressure/concentration/catalyst, and state equations, sources, conditions and rate/equilibrium/safety/cost trade-offs for Haber and Contact processes (6.3.3–6.3.11).'],
      ['6.4 Redox', 'Core', 'Use Roman numerals for oxidation numbers, define redox as simultaneous oxidation and reduction, and define/identify oxidation (gain of O) and reduction (loss of O) (6.4.1–6.4.5).'],
      ['6.4 Redox', 'Supplement', 'Define/identify redox via electron transfer and oxidation number rules, acidified aq. KMnO4 and aq. KI colour changes, and oxidising vs reducing agents (6.4.6–6.4.13).'],
    ],
  ],
  [
    7,
    'Acids, bases and salts',
    [
      ['7.1 The characteristic properties of acids and bases', 'Core', 'Describe reactions of acids (metals, bases, carbonates) and bases (acids, ammonium salts), indicator colours (litmus, thymolphthalein, methyl orange), H+/OH− ions, universal indicator pH, and H+(aq) + OH−(aq) → H2O(l) (7.1.1–7.1.8).'],
      ['7.1 The characteristic properties of acids and bases', 'Supplement', 'Define acids as proton donors and bases as proton acceptors, strong (complete dissociation, e.g. HCl) vs weak (partial dissociation, e.g. CH3COOH) acids, and write their equations (7.1.9–7.1.12).'],
      ['7.2 Oxides', 'Core', 'Classify oxides as acidic (e.g. SO2, CO2) or basic (e.g. CuO, CaO) related to metallic and non-metallic character (7.2.1).'],
      ['7.2 Oxides', 'Supplement', 'Describe amphoteric oxides (reacting with both acids and bases to form salt and water) and classify Al2O3 and ZnO as amphoteric (7.2.2–7.2.3).'],
      ['7.3 Preparation of salts', 'Core', 'Describe preparation/purification of soluble salts (titration, excess metal, insoluble base, insoluble carbonate), general solubility rules, and hydrated vs anhydrous substances (7.3.1–7.3.3).'],
      ['7.3 Preparation of salts', 'Supplement', 'Describe preparation of insoluble salts by precipitation and define water of crystallisation (e.g. CuSO4·5H2O, CoCl2·6H2O) (7.3.4–7.3.5).'],
    ],
  ],
  [
    8,
    'The Periodic Table',
    [
      ['8.1 Arrangement of elements', 'Core', 'Describe periods/groups ordered by increasing proton number, metallic to non-metallic trend across a period, group number vs ion charge, electronic configuration similarities, and property prediction (8.1.1–8.1.5).'],

['8.1 Arrangement of elements', 'Supplement', 'Identify trends in groups given information about the elements (8.1.6).'],
['8.2 Group I properties', 'Core', 'Describe lithium, sodium and potassium as soft metals with decreasing m.p., increasing density and increasing reactivity down Group I, and predict other Group I properties (8.2.1–8.2.2).'],
['8.3 Group VII properties', 'Core', 'Describe chlorine, bromine and iodine as diatomic non-metals (increasing density, decreasing reactivity down group), r.t.p. appearances, halide displacement reactions, and predictions (8.3.1–8.3.4).'],
['8.4 Transition elements', 'Core', 'Describe transition elements as high-density, high-melting-point metals that form coloured compounds and often act as catalysts (8.4.1).'],
['8.4 Transition elements', 'Supplement', 'Describe transition elements as having ions with variable oxidation numbers, including iron(II) and iron(III) (8.4.2).'],
['8.5 Noble gases', 'Core', 'Describe Group VIII noble gases as unreactive, monatomic gases and explain this using electronic configuration (8.5.1).'],
],
],
[
9,
'Metals',
[
['9.1 Properties of metals', 'Core', 'Compare physical properties of metals and non-metals (thermal/electrical conductivity, malleability/ductility, m.p./b.p.) and general reactions with dilute acids, cold water/steam and oxygen (9.1.1–9.1.2).'],
['9.2 Uses of metals', 'Core', 'Relate uses of aluminium (aircraft, overhead cables, food containers) and copper (electrical wiring) to their physical properties (9.2.1).'],
['9.3 Alloys and their properties', 'Core', 'Describe alloys (including brass and stainless steel), state they can be harder/stronger than pure metals, describe uses (e.g. stainless steel cutlery), and identify alloy structure diagrams (9.3.1–9.3.4).'],
['9.3 Alloys and their properties', 'Supplement', 'Explain that different-sized atoms in alloys prevent layers from sliding over each other (9.3.5).'],
['9.4 Reactivity series', 'Core', 'State reactivity order (K, Na, Ca, Mg, Al, C, Zn, Fe, H, Cu, Ag, Au), describe reactions with cold water, steam and dilute HCl, and deduce order from experimental data (9.4.1–9.4.3).'],
['9.4 Reactivity series', 'Supplement', 'Describe relative reactivities via displacement with aqueous Mg, Zn, Fe, Cu and Ag ions, and explain apparent unreactivity of aluminium via its oxide layer (9.4.4–9.4.5).'],
['9.5 Corrosion of metals', 'Core', 'State rusting conditions for iron/steel (hydrated iron(III) oxide) and describe barrier methods (painting, greasing, plastic coating) excluding oxygen or water (9.5.1–9.5.3).'],
['9.5 Corrosion of metals', 'Supplement', 'Describe zinc galvanising (barrier and sacrificial protection) and explain sacrificial protection via reactivity series and electron loss (9.5.4–9.5.5).'],
['9.6 Extraction of metals', 'Core', 'Relate ease of extraction to reactivity series, describe blast furnace extraction of iron from hematite (no symbol equations required), and state aluminium is extracted from bauxite by electrolysis (9.6.1–9.6.3).'],
['9.6 Extraction of metals', 'Supplement', 'State symbol equations for blast furnace iron extraction and describe aluminium electrolysis from purified bauxite (cryolite role, carbon anode replacement, electrode half-equations) (9.6.4–9.6.5).'],
],
],
[
10,
'Chemistry of the environment',
[
['10.1 Water', 'Core', 'Describe chemical tests (anhydrous CoCl2 and CuSO4), purity via m.p./b.p., distilled water in lab work, beneficial/harmful natural water substances, and domestic treatment (sedimentation/filtration, carbon, chlorination) (10.1.1–10.1.7).'],
['10.2 Fertilisers', 'Core', 'State ammonium salts and nitrates are used as fertilisers and describe NPK fertilisers supplying nitrogen, phosphorus and potassium (10.2.1–10.2.2).'],
['10.3 Air quality and climate', 'Core', 'State clean dry air composition (78% N2, 21% O2, remainder noble gases and CO2), pollutant sources/effects, climate-change and acid-rain mitigation strategies, and photosynthesis word equation (10.3.1–10.3.6).'],
['10.3 Air quality and climate', 'Supplement', 'Describe greenhouse warming (CO2 and CH4 absorbing/reflecting/emitting thermal energy), NOx formation and catalytic converter removal (e.g. 2CO + 2NO → 2CO2 + N2), and photosynthesis symbol equation (10.3.7–10.3.9).'],
],
],
[
11,
'Organic chemistry',
[
['11.1 Formulae, functional groups and terminology', 'Core', 'Draw/interpret displayed formulae, general formulae (alkanes, alkenes, alcohols, carboxylic acids), functional group, homologous series, and saturated vs unsaturated compounds (11.1.1–11.1.6).'],
['11.1 Formulae, functional groups and terminology', 'Supplement', 'State structural formulae, define structural isomers (e.g. C4H10 and C4H8 isomers), and describe general characteristics of a homologous series (11.1.7–11.1.9).'],
['11.2 Naming organic compounds', 'Core', 'Name/draw displayed formulae of methane, ethane, ethene, ethanol, ethanoic acid and section 11.4–11.7 products, and identify compound classes from -ane, -ene, -ol and -oic acid (11.2.1–11.2.2).'],
['11.2 Naming organic compounds', 'Supplement', 'Name/draw unbranched alkanes, alkenes (including but-1-ene, but-2-ene), alcohols (including propan-1-ol, propan-2-ol, butan-1-ol, butan-2-ol) and carboxylic acids up to C4, plus unbranched esters (11.2.3–11.2.4).'],
['11.3 Fuels', 'Core', 'Name fossil fuels (coal, natural gas/methane, petroleum), describe fractional distillation of petroleum, column trends (chain length, volatility, b.p., viscosity), and uses of all eight fractions (11.3.1–11.3.7).'],
['11.4 Alkanes', 'Core', 'State single covalent bonding in saturated alkanes and describe combustion and substitution by chlorine (11.4.1–11.4.2).'],
['11.4 Alkanes', 'Supplement', 'Define substitution reaction and describe photochemical monosubstitution of alkanes with chlorine (UV light providing Ea), drawing product formulae (11.4.3–11.4.4).'],
['11.5 Alkenes', 'Core', 'State C=C double bond in unsaturated alkenes, manufacture of alkenes and H2 by catalytic/high-temperature cracking, reasons for cracking, and aqueous bromine test (11.5.1–11.5.4).'],
['11.5 Alkenes', 'Supplement', 'State addition reactions give one product, describe alkene additions with bromine/aq. bromine, H2 (Ni catalyst) and steam (acid catalyst), and draw product formulae (11.5.5–11.5.6).'],
['11.6 Alcohols', 'Core', 'Describe ethanol manufacture by glucose fermentation (25–35 °C, yeast, anaerobic) and catalytic steam addition to ethene (300 °C, 6000 kPa/60 atm, acid catalyst), combustion, and solvent/fuel uses (11.6.1–11.6.3).'],
['11.6 Alcohols', 'Supplement', 'Describe advantages and disadvantages of ethanol manufacture by fermentation vs catalytic addition of steam to ethene (11.6.4).'],
['11.7 Carboxylic acids', 'Core', 'Describe reactions of ethanoic acid with metals, bases and carbonates, including names and formulae of the salts produced (11.7.1).'],
['11.7 Carboxylic acids', 'Supplement', 'Describe ethanoic acid formation by ethanol oxidation (acidified aq. KMnO4 and bacterial vinegar oxidation) and acid-catalysed esterification with an alcohol (11.7.2–11.7.3).'],
['11.8 Polymers', 'Core', 'Define polymers and monomers, describe poly(ethene) addition polymerisation, state plastics are polymers, and describe disposal properties and landfill, ocean and toxic-gas issues (11.8.1–11.8.5).'],
['11.8 Polymers', 'Supplement', 'Identify/deduce repeat units and linkages for addition and condensation polymers (nylon polyamide, PET polyester and depolymerisation/re-polymerisation) and describe proteins as natural polyamides from amino acids (11.8.6–11.8.13).'],
],
],
[
12,
'Experimental techniques and chemical analysis',
[
['12.1 Experimental design', 'Core', 'Name apparatus for time, temperature, mass and volume (stop-watch, thermometer, balance, burette, volumetric pipette, measuring cylinder, gas syringe), evaluate methods, and define solvent, solute, solution, saturated solution, residue and filtrate (12.1.1–12.1.3).'],
['12.2 Acid–base titrations', 'Core', 'Describe acid–base titration using a burette, volumetric pipette and suitable indicator, and identify the end-point (12.2.1–12.2.2).'],
['12.3 Chromatography', 'Core', 'Describe paper chromatography of coloured soluble substances and interpret chromatograms for unknown vs known and pure vs impure substances (12.3.1–12.3.2).'],
['12.3 Chromatography', 'Supplement', 'Describe paper chromatography of colourless soluble substances using a locating agent, and state/use Rf = distance travelled by substance ÷ distance travelled by solvent (12.3.3–12.3.4).'],
['12.4 Separation and purification', 'Core', 'Describe/explain separation using suitable solvent, filtration, crystallisation, simple and fractional distillation; suggest methods; assess purity via m.p. and b.p. (12.4.1–12.4.3).'],
['12.5 Identification of ions and gases', 'Core', 'Describe qualitative tests for anions (CO3^2−, Cl−, Br−, I−, NO3−, SO4^2−, SO3^2−), aqueous cations with NaOH(aq) and NH3(aq), gases (NH3, CO2, Cl2, H2, O2, SO2), and flame tests (Li+, Na+, K+, Ca2+, Ba2+, Cu2+) (12.5.1–12.5.4).'],
],
],
]);