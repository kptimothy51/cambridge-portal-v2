import type { SeedTier, SeedTopic } from './seed-0580';

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(
  groups: Array<[num: number, name: string, rows: RawRow[]]>
): SeedTopic[] {
  return groups.map(([num, name, rows]) => ({
    id: `igcse:0610:topic-${num}`,
    title: `Topic ${num} · ${name}`,
    outcomes: rows.map(([subtopic, tier, text], idx) => ({
      id: `igcse:0610:t${num}-lo-${idx + 1}`,
      subtopic,
      tier,
      text,
    })),
  }));
}

export const IGCSE_0610_TOPICS: SeedTopic[] = buildTopics([
  [
    1,
    'Characteristics and classification of living organisms',
    [
      ['1.1 Characteristics of living organisms', 'Core', 'Describe movement, respiration, sensitivity, growth, reproduction, excretion and nutrition as characteristics of living organisms (1.1.1).'],
      ['1.2 Concept and uses of classification systems', 'Core', 'State classification by shared features, describe species (fertile offspring) and the binomial system (genus and species), and construct/use dichotomous keys (1.2.1–1.2.4).'],
      ['1.2 Concept and uses of classification systems', 'Supplement', 'Explain that classification reflects evolutionary relationships and that DNA base sequences are more similar in more closely related groups (1.2.5–1.2.7).'],
      ['1.3 Features of organisms', 'Core', 'State main features for animal/plant kingdoms, vertebrates (mammals, birds, reptiles, amphibians, fish) and arthropods (myriapods, insects, arachnids, crustaceans), and classify organisms (1.3.1–1.3.3).'],
      ['1.3 Features of organisms', 'Supplement', 'State features for all five kingdoms (animal, plant, fungus, prokaryote, protoctist), ferns and flowering plants (dicots/monocots), classify them, and state virus features (protein coat and genetic material) (1.3.4–1.3.7).'],
    ],
  ],
  [
    2,
    'Organisation of the organism',
    [
      ['2.1 Cell structure', 'Core', 'Describe, compare, identify and state functions of plant, animal and bacterial cell structures (cell wall, cell membrane, nucleus, cytoplasm, chloroplasts, ribosomes, mitochondria, vacuoles, circular DNA, plasmids), cell division, specialised cells, and organisation levels (2.1.1–2.1.7).'],
      ['2.2 Size of specimens', 'Core', 'State and use magnification = image size ÷ actual size and calculate magnification and size in millimetres (2.2.1–2.2.2).'],
      ['2.2 Size of specimens', 'Supplement', 'Convert measurements between millimetres (mm) and micrometres (µm) (2.2.3).'],
    ],
  ],
  [
    3,
    'Movement into and out of cells',
    [
      ['3.1 Diffusion', 'Core', 'Describe diffusion down a concentration gradient driven by kinetic energy, movement through cell membranes, importance of gases/solutes, and factors (surface area, temperature, concentration gradient, distance) (3.1.1–3.1.5).'],
      ['3.2 Osmosis', 'Core', 'Describe water as a solvent, osmosis across partially permeable membranes and cell membranes, dialysis tubing/plant tissue investigations, and water pressure support against cell walls (3.2.1–3.2.6).'],
      ['3.2 Osmosis', 'Supplement', 'Describe osmosis via water potential, explain turgid, turgor pressure, plasmolysis and flaccid in plant cells, and explain water potential in water uptake/loss (3.2.7–3.2.9).'],
      ['3.3 Active transport', 'Core', 'Describe active transport against a concentration gradient using energy from respiration (3.3.1).'],
      ['3.3 Active transport', 'Supplement', 'Explain importance of active transport (including ion uptake by root hairs) and state that protein carriers move molecules/ions across membranes (3.3.2–3.3.3).'],
    ],
  ],
  [
    4,
    'Biological molecules',
    [
      ['4.1 Biological molecules', 'Core', 'List elements in carbohydrates, fats and proteins, state subunits (glucose, amino acids, fatty acids and glycerol), and describe iodine, Benedict’s, biuret, ethanol emulsion and DCPIP tests (4.1.1–4.1.3).'],
      ['4.1 Biological molecules', 'Supplement', 'Describe DNA double helix structure with bases held by bonds pairing A with T and C with G (4.1.4).'],
    ],
  ],
  [
    5,
    'Enzymes',
    [
      ['5.1 Enzymes', 'Core', 'Describe catalysts and enzymes as biological catalysts sustaining life, complementary active site action, and investigate temperature/pH effects (optimum and denaturation) (5.1.1–5.1.5).'],
      ['5.1 Enzymes', 'Supplement', 'Explain enzyme-substrate complex formation, specificity, temperature effects (kinetic energy, effective collisions, shape/fit, denaturation) and pH effects (5.1.6–5.1.9).'],
    ],
  ],
  [
    6,
    'Plant nutrition',
    [
      ['6.1 Photosynthesis', 'Core', 'Describe photosynthesis, word equation, chlorophyll role, carbohydrate uses/storage (starch, cellulose, glucose, sucrose, nectar), nitrate/magnesium ions, and investigations including hydrogencarbonate indicator (6.1.1–6.1.9).'],
      ['6.1 Photosynthesis', 'Supplement', 'State balanced equation 6CO2 + 6H2O → C6H12O6 + 6O2 and identify/explain limiting factors (6.1.10–6.1.11).'],
      ['6.2 Leaf structure', 'Core', 'Identify dicotyledonous leaf structures (chloroplasts, cuticle, guard cells, stomata, epidermis, palisade/spongy mesophyll, air spaces, vascular bundles, xylem, phloem) and explain adaptations (6.2.1–6.2.3).'],
    ],
  ],
  [
    7,
    'Human nutrition',
    [
      ['7.1 Diet', 'Core', 'Describe a balanced diet, sources and importance of carbohydrates, fats/oils, proteins, vitamins C and D, calcium and iron, fibre and water, and causes of scurvy and rickets (7.1.1–7.1.3).'],
      ['7.2 Digestive system', 'Core', 'Identify alimentary canal and associated organs (salivary glands, pancreas, liver, gall bladder) and describe ingestion, digestion, absorption, assimilation and egestion (7.2.1–7.2.2).'],
      ['7.3 Physical digestion', 'Core', 'Describe physical digestion increasing surface area, identify/describe human teeth types and structure (enamel, dentine, pulp, nerves, blood vessels, cement), and stomach churning (7.3.1–7.3.6).'],
      ['7.3 Physical digestion', 'Supplement', 'Outline the role of bile in emulsifying fats and oils to increase surface area for chemical digestion (7.3.7).'],
      ['7.4 Chemical digestion', 'Core', 'Describe breakdown of large insoluble to small soluble molecules by amylase, proteases and lipase (secretion and action sites) and functions of stomach HCl (7.4.1–7.4.5).'],
      ['7.4 Chemical digestion', 'Supplement', 'Describe starch digestion (amylase to maltose, maltase to glucose on epithelium), pepsin and trypsin sites/pH, and bile neutralising stomach acid (7.4.6–7.4.8).'],
      ['7.5 Absorption', 'Core', 'State that nutrients are absorbed in the small intestine and water in the small intestine and colon (7.5.1–7.5.2).'],
      ['7.5 Absorption', 'Supplement', 'Explain villi and microvilli surface area, describe villus structure, and describe roles of capillaries and lacteals (7.5.3–7.5.5).'],
    ],
  ],
  [
    8,
    'Transport in plants',
    [
      ['8.1 Xylem and phloem', 'Core', 'State functions of xylem (water, mineral ions, support) and phloem (sucrose, amino acids) and identify them in roots, stems and leaves (8.1.1–8.1.2).'],
      ['8.1 Xylem and phloem', 'Supplement', 'Relate xylem vessel structure (lignified thick walls, no cell contents, continuous tube without cross walls) to function (8.1.3).'],
      ['8.2 Water uptake', 'Core', 'Identify root hair cells, state large surface area role, outline pathway (root hair → root cortex → xylem → mesophyll), and investigate using stain (8.2.1–8.2.4).'],
      ['8.3 Transpiration', 'Core', 'Describe transpiration (evaporation from mesophyll surfaces, diffusion through stomata) and investigate temperature and wind speed effects (8.3.1–8.3.3).'],
      ['8.3 Transpiration', 'Supplement', 'Explain water vapour loss via air spaces/stomata, transpiration pull and cohesion column, effects of temperature/wind/humidity, and wilting (8.3.4–8.3.7).'],
      ['8.4 Translocation', 'Supplement', 'Describe translocation of sucrose and amino acids in phloem from sources to sinks and why organs switch between source and sink (8.4.1–8.4.3).'],
    ],
  ],
  [
    9,
    'Transport in animals',
    [
      ['9.1 Circulatory systems', 'Core', 'Describe circulatory system as blood vessels with a pump and one-way valves (9.1.1).'],
      ['9.1 Circulatory systems', 'Supplement', 'Describe single circulation of a fish, double circulation of a mammal, and advantages of double circulation (9.1.2–9.1.4).'],
      ['9.2 Heart', 'Core', 'Identify heart structures, artery/vein direction, monitoring (ECG, pulse, valve sounds), exercise effect, and CHD blockage, risk factors and prevention (9.2.1–9.2.6).'],
      ['9.2 Heart', 'Supplement', 'Identify atrioventricular and semilunar valves, explain wall thicknesses and septum role, describe atrial/ventricular contraction and valves, and explain exercise effect (9.2.7–9.2.11).'],
      ['9.3 Blood vessels', 'Core', 'Describe artery, vein and capillary structure (wall, lumen, valves), capillary functions, and main heart, lung and kidney vessels (9.3.1–9.3.3).'],
      ['9.3 Blood vessels', 'Supplement', 'Relate artery/vein structure to blood pressure, capillary structure to function, and identify hepatic artery, hepatic veins and hepatic portal vein (9.3.4–9.3.6).'],
      ['9.4 Blood', 'Core', 'List and identify red/white blood cells, platelets and plasma, state their functions, and state clotting roles (prevent blood loss and pathogen entry) (9.4.1–9.4.4).'],
      ['9.4 Blood', 'Supplement', 'Identify lymphocytes (antibodies) and phagocytes (phagocytosis) and describe clotting as fibrinogen converting to fibrin mesh (9.4.5–9.4.7).'],
    ],
  ],
  [
    10,
    'Diseases and immunity',
    [

['10.1 Diseases and immunity', 'Core', 'Describe pathogens, transmissible diseases, direct/indirect transmission, body defences (skin, nose hairs, mucus, stomach acid, white blood cells) and hygiene/sanitation controls (10.1.1–10.1.5).'],
['10.1 Diseases and immunity', 'Supplement', 'Explain active immunity, antigens, complementary antibodies, vaccination and memory cells, passive immunity (placenta and breast milk), and cholera toxin/osmotic diarrhoea (10.1.6–10.1.17).'],
],
],
[
11,
'Gas exchange in humans',
[
['11.1 Gas exchange in humans', 'Core', 'Describe gas exchange surface features, identify breathing system parts, test inspired/expired air with limewater, compare gas composition, and investigate exercise effects (11.1.1–11.1.5).'],
['11.1 Gas exchange in humans', 'Supplement', 'Identify internal/external intercostal muscles, state tracheal cartilage role, explain ventilation mechanics, gas differences, brain CO2 control, and goblet/mucus/ciliated cell protection (11.1.6–11.1.11).'],
],
],
[
12,
'Respiration',
[
['12.1 Respiration', 'Core', 'State uses of energy in living organisms and investigate temperature effects on yeast respiration (12.1.1–12.1.2).'],
['12.2 Aerobic respiration', 'Core', 'Describe aerobic respiration and state its word equation: glucose + oxygen → carbon dioxide + water (12.2.1–12.2.2).'],
['12.2 Aerobic respiration', 'Supplement', 'State the balanced equation for aerobic respiration: C6H12O6 + 6O2 → 6CO2 + 6H2O (12.2.3).'],
['12.3 Anaerobic respiration', 'Core', 'Describe anaerobic respiration (much less energy per glucose) and word equations in yeast (alcohol + CO2) and muscles (lactic acid) (12.3.1–12.3.4).'],
['12.3 Anaerobic respiration', 'Supplement', 'State yeast equation C6H12O6 → 2C2H5OH + 2CO2, lactic acid oxygen debt, and debt removal via fast heart rate, deep breathing and liver aerobic respiration (12.3.5–12.3.7).'],
],
],
[
13,
'Excretion in humans',
[
['13.1 Excretion in humans', 'Core', 'State CO2 excretion via lungs and urea/excess water/ions via kidneys, and identify kidneys, ureters, bladder and urethra (13.1.1–13.1.3).'],
['13.1 Excretion in humans', 'Supplement', 'Identify cortex and medulla, outline nephron filtration (glomerulus) and reabsorption, liver amino acid assimilation and deamination to urea, and urea toxicity (13.1.4–13.1.9).'],
],
],
[
14,
'Coordination and response',
[
['14.1 Coordination and response', 'Core', 'State electrical impulses along neurones, CNS and PNS, identify sensory/relay/motor neurones, describe simple reflex arc/action and synapses (14.1.1–14.1.7).'],
['14.1 Coordination and response', 'Supplement', 'Describe synapse structure (vesicles, neurotransmitter, synaptic gap, receptors), impulse transmission steps, and one-way conduction (14.1.8–14.1.10).'],
['14.2 Sense organs', 'Core', 'Describe sense organs, identify eye structures (cornea, iris, pupil, lens, retina, optic nerve, blind spot), state functions and explain pupil reflex (14.2.1–14.2.4).'],
['14.2 Sense organs', 'Supplement', 'Explain antagonistic circular/radial iris muscles, accommodation (ciliary muscles, suspensory ligaments, lens shape), rods/cones distribution and function, and fovea (14.2.5–14.2.9).'],
['14.3 Hormones', 'Core', 'Describe hormones, identify adrenal/adrenaline, pancreas/insulin, testes/testosterone and ovaries/oestrogen, adrenaline fight-or-flight effects, and compare nervous vs hormonal control (14.3.1–14.3.4).'],
['14.3 Hormones', 'Supplement', 'State glucagon secretion by pancreas and adrenaline role in increasing blood glucose concentration and heart rate (14.3.5–14.3.6).'],
['14.4 Homeostasis', 'Core', 'Describe homeostasis as maintaining a constant internal environment and state that insulin decreases blood glucose (14.4.1–14.4.2).'],
['14.4 Homeostasis', 'Supplement', 'Explain negative feedback, liver/insulin/glucagon glucose control, Type 1 diabetes treatment, skin structure, shivering/sweating/insulation, and vasodilation/vasoconstriction (14.4.3–14.4.8).'],
['14.5 Tropic responses', 'Core', 'Describe and investigate gravitropism and phototropism in shoots and roots (14.5.1–14.5.3).'],
['14.5 Tropic responses', 'Supplement', 'Explain shoot phototropism and gravitropism via auxin made in shoot tip, diffusion, unequal distribution and cell elongation (14.5.4–14.5.5).'],
],
],
[
15,
'Drugs',
[
['15.1 Drugs', 'Core', 'Describe drugs, use of antibiotics for bacterial infections, antibiotic resistance reducing effectiveness, and that antibiotics do not affect viruses (15.1.1–15.1.4).'],
['15.1 Drugs', 'Supplement', 'Explain how using antibiotics only when essential limits development of resistant bacteria such as MRSA (15.1.5).'],
],
],
[
16,
'Reproduction',
[
['16.1 Asexual reproduction', 'Core', 'Describe asexual reproduction producing genetically identical offspring from one parent and identify examples (16.1.1–16.1.2).'],
['16.1 Asexual reproduction', 'Supplement', 'Discuss advantages and disadvantages of asexual reproduction in wild populations and crop production (16.1.3).'],
['16.2 Sexual reproduction', 'Core', 'Describe sexual reproduction (fusion of gamete nuclei forming zygote and genetically different offspring) and fertilisation (16.2.1–16.2.2).'],
['16.2 Sexual reproduction', 'Supplement', 'State gametes are haploid and zygotes diploid, and discuss advantages/disadvantages in wild populations and crop production (16.2.3–16.2.4).'],
['16.3 Sexual reproduction in plants', 'Core', 'Identify/draw insect- and wind-pollinated flower parts and pollen, describe pollination, fertilisation, adaptations and seed germination conditions (water, oxygen, suitable temperature) (16.3.1–16.3.8).'],
['16.3 Sexual reproduction in plants', 'Supplement', 'Describe self- and cross-pollination, discuss population effects (variation, adaptation, pollinator reliance), and describe pollen tube growth into ovule (16.3.9–16.3.12).'],
['16.4 Sexual reproduction in humans', 'Core', 'Identify male/female reproductive organs and functions, fertilisation, sperm and egg adaptations, gamete comparisons, implantation, and umbilical cord/placenta/amniotic sac/fluid (16.4.1–16.4.8).'],
['16.4 Sexual reproduction in humans', 'Supplement', 'Describe nutrient, gas and waste exchange across placenta/umbilical cord and state pathogens and toxins can cross the placenta (16.4.9–16.4.10).'],
['16.5 Sex hormones in humans', 'Core', 'Describe testosterone and oestrogen in puberty and menstrual cycle changes in ovaries and uterus lining (16.5.1–16.5.2).'],
['16.5 Sex hormones in humans', 'Supplement', 'Describe sites of oestrogen/progesterone production and roles of FSH, LH, progesterone and oestrogen in menstrual cycle and pregnancy (16.5.3–16.5.4).'],
['16.6 Sexually transmitted infections', 'Core', 'Describe STIs, HIV as pathogen causing STI that may lead to AIDS, HIV transmission methods, and controlling STI spread (16.6.1–16.6.5).'],
],
],
[
17,
'Inheritance',
[
['17.1 Chromosomes, genes and proteins', 'Core', 'State chromosomes are DNA with genes, define gene and allele, and describe X/Y sex inheritance (17.1.1–17.1.4).'],
['17.1 Chromosomes, genes and proteins', 'Supplement', 'Explain DNA base sequence coding for amino acids/protein shape, mRNA and ribosome protein synthesis, gene expression, and haploid vs diploid (23 pairs in humans) (17.1.5–17.1.12).'],
['17.2 Mitosis', 'Supplement', 'Describe mitosis (genetically identical cells), roles (growth, repair, replacement, asexual reproduction), prior chromosome replication, separation, and stem cells (17.2.1–17.2.5).'],
['17.3 Meiosis', 'Supplement', 'State meiosis produces gametes by reduction division halving chromosome number from diploid to haploid, creating genetically different cells (17.3.1–17.3.2).'],
['17.4 Monohybrid inheritance', 'Core', 'Define inheritance, genotype, phenotype, homozygous, heterozygous, pure-breeding, dominant and recessive; interpret pedigrees, 1:1 and 3:1 crosses, and Punnett squares (17.4.1–17.4.12).'],
['17.4 Monohybrid inheritance', 'Supplement', 'Explain test crosses, codominance, ABO blood groups (IA, IB, IO), sex-linked characteristics (red-green colour blindness) and genetic diagrams (17.4.13–17.4.18).'],
],
],
[
18,
'Variation and selection',
[
['18.1 Variation', 'Core', 'Describe variation, continuous vs discontinuous variation and causes, mutation forming new alleles, and ionising radiation/chemicals increasing mutation rate (18.1.1–18.1.8).'],
['18.1 Variation', 'Supplement', 'Describe gene mutation as random DNA base sequence change and list mutation, meiosis, random mating and random fertilisation as variation sources (18.1.9–18.1.10).'],
['18.2 Adaptive features', 'Core', 'Describe adaptive features as inherited features aiding survival and reproduction, and interpret images/information (18.2.1–18.2.2).'],
['18.2 Adaptive features', 'Supplement', 'Explain the adaptive features of hydrophytes and xerophytes to their environments (18.2.3).'],
['18.3 Selection', 'Core', 'Describe natural selection and selective breeding (artificial selection) over generations in crops and livestock (18.3.1–18.3.3).'],
['18.3 Selection', 'Supplement', 'Describe adaptation, antibiotic-resistant bacteria as natural selection, and differences between natural and artificial selection (18.3.4–18.3.6).'],
],
],
[
19,
'Organisms and their environment',
[
['19.1 Energy flow', 'Core', 'State the Sun is the principal energy input and describe energy flow from light to chemical energy and transfer to the environment (19.1.1–19.1.2).'],
['19.2 Food chains and food webs', 'Core', 'Describe/construct food chains and webs, producers, consumers, herbivores, carnivores, decomposers, human impacts, pyramids of numbers/biomass, and trophic levels (19.2.1–19.2.14).'],
['19.2 Food chains and food webs', 'Supplement', 'Draw/interpret pyramids of energy and advantages over numbers/biomass, inefficient energy transfer, fewer than five trophic levels, and crop vs livestock efficiency (19.2.15–19.2.19).'],
['19.3 Nutrient cycles', 'Core', 'Describe the carbon cycle (photosynthesis, respiration, feeding, decomposition, fossil fuel formation, combustion) (19.3.1).'],
['19.3 Nutrient cycles', 'Supplement', 'Describe the nitrogen cycle and roles of microorganisms (decomposition, nitrification, nitrogen fixation, denitrification) (19.3.2–19.3.3).'],
['19.4 Populations', 'Core', 'Describe population, community and ecosystem, growth factors (food, competition, predation, disease), and sigmoid curve phases (lag, log, stationary, death) (19.4.1–19.4.6).'],
['19.4 Populations', 'Supplement', 'Explain the factors causing each phase of the sigmoid population growth curve with reference to limiting factors (19.4.7).'],
],
],
[
20,
'Human influences on ecosystems',
[
['20.1 Food supply', 'Core', 'Describe increased food production (machinery, fertilisers, insecticides, herbicides, selective breeding) and pros/cons of monocultures and intensive livestock (20.1.1–20.1.3).'],
['20.2 Habitat destruction', 'Core', 'Describe biodiversity, reasons for habitat destruction, food web impacts, and undesirable effects of deforestation (20.2.1–20.2.4).'],
['20.3 Pollution', 'Core', 'Describe aquatic effects of untreated sewage/excess fertiliser, non-biodegradable plastics, and methane/CO2 enhanced greenhouse effect and climate change (20.3.1–20.3.3).'],
['20.3 Pollution', 'Supplement', 'Explain eutrophication (nitrate ions → producer growth → death/decomposition → aerobic respiration by decomposers → low dissolved O2 → organism death) (20.3.4).'],
['20.4 Conservation', 'Core', 'Describe sustainable resources (forests, fish stocks), extinction/endangerment causes, and conservation (protection, education, captive breeding, seed banks) (20.4.1–20.4.4).'],
['20.4 Conservation', 'Supplement', 'Explain sustainable forest/fish management, conservation programme reasons, AI and IVF in captive breeding, and reduced genetic variation risks (20.4.5–20.4.9).'],
],
],
[
21,
'Biotechnology and genetic modification',
[
['21.1 Biotechnology and genetic modification', 'Core', 'State bacteria are useful due to rapid reproduction and ability to make complex molecules (21.1.1).'],
['21.1 Biotechnology and genetic modification', 'Supplement', 'Discuss usefulness of bacteria due to few ethical concerns and presence of plasmids (21.1.2).'],
['21.2 Biotechnology', 'Core', 'Describe yeast anaerobic respiration (ethanol biofuels, bread-making), pectinase in fruit juice, and biological washing powders (21.2.1–21.2.4).'],
['21.2 Biotechnology', 'Supplement', 'Explain lactase for lactose-free milk, fermenters (insulin, penicillin, mycoprotein), and controlled conditions (temperature, pH, oxygen, nutrients, waste) (21.2.5–21.2.7).'],
['21.3 Genetic modification', 'Core', 'Describe genetic modification and outline examples (human proteins in bacteria; herbicide resistance, insect resistance and nutrition in crops) (21.3.1–21.3.2).'],
['21.3 Genetic modification', 'Supplement', 'Outline bacterial recombinant plasmid production (restriction enzymes, sticky ends, DNA ligase, multiplication, expression) and discuss GM crop pros/cons (soya, maize, rice) (21.3.3–21.3.4).'],
],
],
]);