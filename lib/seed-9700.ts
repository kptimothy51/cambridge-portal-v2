import type { SeedTier, SeedTopic } from './seed-0580';

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(
  prefix: 'as-level:9700' | 'a-level:9700',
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

export const AS_9700_TOPICS: SeedTopic[] = buildTopics('as-level:9700', [
  [
    1,
    'Cell structure',
    [
      ['1.1 The microscope in cell studies', 'Core', 'Make temporary light-microscope slides, draw cells, calculate magnification and actual size (drawings, photomicrographs, SEM/TEM), use eyepiece graticule and stage micrometer (mm, µm, nm), and compare resolution vs magnification (1.1.1–1.1.5).'],
      ['1.2 Cells as the basic units of living organisms', 'Core', 'Recognise eukaryotic organelles/structures and outline functions, interpret/compare plant and animal micrographs, state ATP use, outline prokaryotic bacterial features (1–5 µm, peptidoglycan wall, circular DNA, 70S ribosomes), compare prokaryotes vs eukaryotes, and describe non-cellular viruses (1.2.1–1.2.7).'],
    ],
  ],
  [
    2,
    'Biological molecules',
    [
      ['2.1 Testing for biological molecules', 'Core', 'Describe and carry out Benedict’s reducing-sugar test, iodine starch test, lipid emulsion test, biuret protein test, semi-quantitative Benedict’s test, and non-reducing sugar acid-hydrolysis test (2.1.1–2.1.3).'],
      ['2.2 Carbohydrates and lipids', 'Core', 'Draw ring α- and β-glucose; define monomer, polymer, macromolecule, mono-/di-/polysaccharide; describe glycosidic bond condensation/hydrolysis; relate starch (amylose/amylopectin), glycogen and cellulose structures to function; describe triglycerides (ester bonds) and phospholipids (2.2.1–2.2.11).'],
      ['2.3 Proteins', 'Core', 'Draw amino acids and peptide bond formation/breakage; explain primary, secondary, tertiary and quaternary structure and stabilising interactions; compare globular (haemoglobin) and fibrous (collagen) proteins (2.3.1–2.3.8).'],
      ['2.4 Water', 'Core', 'Explain hydrogen bonding between water molecules and relate solvent action, high specific heat capacity and latent heat of vaporisation to roles in living organisms (2.4.1).'],
    ],
  ],
  [
    3,
    'Enzymes',
    [
      ['3.1 Mode of action of enzymes', 'Core', 'Distinguish intracellular vs extracellular globular enzymes; explain active site, enzyme–substrate complex, lowered activation energy, lock-and-key and induced-fit specificity; investigate catalase/amylase and colorimetry (3.1.1–3.1.4).'],
      ['3.2 Factors that affect enzyme action', 'Core', 'Investigate and explain temperature, pH (buffers), enzyme, substrate and inhibitor concentration; explain Vmax and Michaelis–Menten constant Km; explain reversible competitive vs non-competitive inhibitors; compare alginate-immobilised vs free enzymes (3.2.1–3.2.4).'],
    ],
  ],
  [
    4,
    'Cell membranes and transport',
    [
      ['4.1 Fluid mosaic membranes', 'Core', 'Describe fluid mosaic phospholipid bilayer and proteins, cholesterol/glycolipid/glycoprotein arrangement and roles (stability, fluidity, permeability, transport, signalling, recognition), and ligand–receptor cell signalling stages (4.1.1–4.1.4).'],
      ['4.2 Movement into and out of cells', 'Core', 'Explain simple and facilitated diffusion, osmosis, active transport, endocytosis and exocytosis; investigate with plant tissue, Visking tubing and agar blocks (SA:V ratio); explain water potential effects on plant and animal cells (4.2.1–4.2.6).'],
    ],
  ],
  [
    5,
    'The mitotic cell cycle',
    [
      ['5.1 Replication and division of nuclei and cells', 'Core', 'Describe chromosome structure (DNA, histones, sister chromatids, centromere, telomeres), mitosis roles, cell cycle (G1, S, G2, mitosis, cytokinesis), telomere protection, stem cells, and tumour formation (5.1.1–5.1.6).'],
      ['5.2 Chromosome behaviour in mitosis', 'Core', 'Describe chromosome, nuclear envelope, cell surface membrane and spindle behaviour across prophase, metaphase, anaphase and telophase, and identify stages in micrographs/slides (5.2.1–5.2.2).'],
    ],
  ],
  [
    6,
    'Nucleic acids and protein synthesis',
    [
      ['6.1 Structure of nucleic acids and replication of DNA', 'Core', 'Describe nucleotides (including ATP), purines (A, G) vs pyrimidines (C, T, U), antiparallel 5′–3′ DNA double helix (C–G and A–T H-bonds, phosphodiester bonds), semi-conservative replication (DNA polymerase, DNA ligase, leading vs lagging strands), and mRNA structure (6.1.1–6.1.5).'],
      ['6.2 Protein synthesis', 'Core', 'Explain genes coding for polypeptides, universal triplet genetic code (start/stop codons), transcription and translation (RNA polymerase, mRNA, codons, tRNA, anticodons, ribosomes), template vs non-template strands, intron/exon splicing, and substitution/deletion/insertion mutations (6.2.1–6.2.7).'],
    ],
  ],
  [
    7,
    'Transport in plants',
    [
      ['7.1 Structure of transport tissues', 'Core', 'Draw plan diagrams and describe xylem/phloem distribution in herbaceous dicot stems, roots and leaves; draw/label xylem vessel elements, phloem sieve tube elements and companion cells and relate structure to function (7.1.1–7.1.4).'],
      ['7.2 Transport mechanisms', 'Core', 'Describe apoplast (lignin, cellulose) and symplast (endodermis, Casparian strip, suberin) water pathways, transpiration, cohesion–tension and adhesion, xerophytic leaf adaptations, companion-cell proton pump/cotransporter loading, and phloem mass flow (7.2.1–7.2.8).'],
    ],
  ],
  [
    8,
    'Transport in mammals',
    [
      ['8.1 The circulatory system', 'Core', 'Describe closed double circulation, pulmonary/systemic vessels (pulmonary artery/vein, aorta, vena cava), artery/vein/capillary structure vs function and plan diagrams, blood cell recognition/drawing, water transport properties, and tissue fluid formation (8.1.1–8.1.7).'],
      ['8.2 Transport of oxygen and carbon dioxide', 'Core', 'Describe RBC roles (haemoglobin, carbonic anhydrase, haemoglobinic acid, carbaminohaemoglobin), chloride shift, plasma CO2 transport, adult haemoglobin O2 dissociation curve, and Bohr shift (8.2.1–8.2.6).'],
      ['8.3 The heart', 'Core', 'Describe external/internal mammalian heart structure, atrial vs ventricular and left vs right wall thickness, cardiac cycle pressure/valve events, and SAN, AVN and Purkyne tissue roles (8.3.1–8.3.4).'],
    ],
  ],
  [
    9,
    'Gas exchange',
    [
      ['9.1 The gas exchange system', 'Core', 'Describe human gas exchange structure and tissue distribution (cartilage, ciliated epithelium, goblet cells, squamous epithelium, smooth muscle, elastic fibres, capillaries), draw trachea/bronchus plan diagrams, and describe alveolar gas exchange (9.1.1–9.1.7).'],
    ],
  ],
  [
    10,
    'Infectious diseases',
    [
      ['10.1 Infectious diseases', 'Core', 'State pathogens and transmission for cholera (Vibrio cholerae), malaria (Plasmodium spp.), TB (Mycobacterium tuberculosis / M. bovis) and HIV/AIDS (HIV), and discuss biological, social and economic prevention/control factors (10.1.1–10.1.4).'],
      ['10.2 Antibiotics', 'Core', 'Outline how penicillin acts on bacteria and why antibiotics do not affect viruses, and discuss antibiotic resistance consequences and steps to reduce its impact (10.2.1–10.2.2).'],
    ],
  ],
  [
    11,
    'Immunity',
    [
      ['11.1 The immune system', 'Core', 'Describe phagocytes (macrophages and neutrophils), self vs non-self antigens, primary immune response (macrophages, B-lymphocytes/plasma cells, T-helper and T-killer cells), and memory cells in secondary immunity (11.1.1–11.1.4).'],
      ['11.2 Antibodies and vaccination', 'Core', 'Relate antibody structure to function, outline hybridoma monoclonal antibody production and diagnostic/therapeutic uses, compare active/passive and natural/artificial immunity, and explain vaccination programmes (11.2.1–11.2.6).'],
    ],
  ],
]);

export const A_LEVEL_9700_TOPICS: SeedTopic[] = buildTopics('a-level:9700', [
  [
    12,
    'Energy and respiration',
    [
      ['12.1 Energy', 'Supplement', 'Outline energy uses (active transport, movement, anabolic reactions), ATP features as universal energy currency, substrate-linked vs chemiosmotic ATP synthesis, substrate energy values, and RQ definitions, calculations and respirometer experiments (12.1.1–12.1.7).'],
      ['12.2 Respiration', 'Supplement', 'Locate and outline glycolysis, link reaction (CoA), Krebs cycle (oxaloacetate, citrate, decarboxylation/dehydrogenation, NAD/FAD) and oxidative phosphorylation (ETC, proton gradient, ATP synthase, O2 final acceptor); mitochondrial structure; lactate/ethanol fermentation; rice adaptations; DCPIP/methylene blue and respirometer investigations (12.2.1–12.2.14).'],
    ],
  ],
  [
    13,
    'Photosynthesis',
    [
      ['13.1 Photosynthesis as an energy transfer process', 'Supplement', 'Relate chloroplast structure (grana/thylakoids vs stroma) to function; describe pigments, absorption/action spectra and chromatography (Rf); explain cyclic (PSI) and non-cyclic (PSI + PSII, photolysis) photophosphorylation, Calvin cycle (rubisco, RuBP, GP, TP) and intermediate uses (13.1.1–13.1.12).'],
      ['13.2 Investigation of limiting factors', 'Supplement', 'State and explain light intensity, CO2 concentration and temperature as limiting factors, and describe/carry out DCPIP/methylene blue chloroplast suspension and whole/aquatic plant investigations (13.2.1–13.2.4).'],
    ],
  ],
  [
    14,
    'Homeostasis',
    [

['14.1 Homeostasis in mammals', 'Supplement', 'Explain homeostasis and negative feedback; liver deamination to urea; kidney and nephron structure (ultrafiltration in Bowman’s capsule, selective reabsorption in PCT); osmoregulation (hypothalamus, posterior pituitary, ADH, aquaporins, collecting duct); glucagon G-protein/cAMP signalling cascade; insulin/glucagon blood glucose control and glucose oxidase/peroxidase biosensors (14.1.1–14.1.11).'],
['14.2 Homeostasis in plants', 'Supplement', 'Explain stomatal aperture balance (CO2 uptake vs transpiration) and daily rhythms, guard cell opening/closing mechanism, and abscisic acid with Ca2+ second messenger in stomatal closure under water stress (14.2.1–14.2.4).'],
],
],
[
15,
'Control and coordination',
[
['15.1 Control and coordination in mammals', 'Supplement', 'Compare nervous and endocrine systems; sensory, intermediate and motor neurones; sensory receptors (taste chemoreceptor); resting potential, action potential, refractory period and saltatory conduction; cholinergic synapses (Ca2+); neuromuscular junctions, T-tubules, sarcoplasmic reticulum, sarcomere ultrastructure and sliding filament model (15.1.1–15.1.12).'],
['15.2 Control and coordination in plants', 'Supplement', 'Describe Venus fly trap rapid closure, explain auxin-stimulated proton pumping to acidify cell walls for elongation growth, and describe gibberellin role in barley germination (15.2.1–15.2.3).'],
],
],
[
16,
'Inheritance',
[
['16.1 Passage of information from parents to offspring', 'Supplement', 'Explain haploid (n), diploid (2n), homologous pairs and meiosis stages (prophase I through telophase II); explain crossing over, independent assortment and random fertilisation generating variation (16.1.1–16.1.7).'],
['16.2 The roles of genes in determining the phenotype', 'Supplement', 'Define genetics terms; solve monohybrid, dihybrid, codominance, multiple allele, sex linkage, autosomal linkage, epistasis and test-cross diagrams; apply chi-squared test; explain TYR, HBB, F8, HTT and Le/le gibberellin stem-elongation alleles (16.2.1–16.2.7).'],
['16.3 Gene control', 'Supplement', 'Compare structural vs regulatory genes and repressible vs inducible enzymes; explain prokaryotic lac operon (without cAMP), eukaryotic transcription factors, and gibberellin breakdown of DELLA repressors (16.3.1–16.3.4).'],
],
],
[
17,
'Selection and evolution',
[
['17.1 Variation', 'Supplement', 'Explain genetic and environmental causes of phenotypic variation, discontinuous vs continuous variation and their genetic basis, and use the t-test to compare two sample means (17.1.1–17.1.4).'],
['17.2 Natural and artificial selection', 'Supplement', 'Explain natural selection, stabilising/disruptive/directional selection, founder effect, genetic drift and bottleneck effect, antibiotic resistance, Hardy–Weinberg calculations and conditions, and selective breeding (wheat/rice, maize, dairy cattle) (17.2.1–17.2.7).'],
['17.3 Evolution', 'Supplement', 'Outline evolution via gene-pool changes, discuss DNA sequence evidence for evolutionary relationships, and explain allopatric (geographical) vs sympatric (ecological/behavioural) speciation (17.3.1–17.3.3).'],
],
],
[
18,
'Classification, biodiversity and conservation',
[
['18.1 Classification', 'Supplement', 'Discuss biological, morphological and ecological species concepts; Archaea, Bacteria and Eukarya domains; Eukarya taxonomic hierarchy; Protoctista, Fungi, Plantae and Animalia features; virus classification (DNA/RNA, ss/ds) (18.1.1–18.1.6).'],
['18.2 Biodiversity', 'Supplement', 'Define ecosystem and niche, three biodiversity levels, random sampling, frame quadrats, line/belt transects, mark–release–recapture (Lincoln index), Spearman’s rank and Pearson’s linear correlation, and Simpson’s index of diversity (D) (18.2.1–18.2.6).'],
['18.3 Conservation', 'Supplement', 'Explain extinction causes, reasons to maintain biodiversity, zoos, botanic gardens, conserved areas, frozen zoos, seed banks, assisted reproduction (IVF, embryo transfer, surrogacy), invasive alien species control, and IUCN/CITES roles (18.3.1–18.3.6).'],
],
],
[
19,
'Genetic technology',
[
['19.1 Principles of genetic technology', 'Supplement', 'Define recombinant DNA and genetic engineering; gene sourcing (DNA, mRNA/reverse transcriptase, chemical synthesis); restriction endonucleases, DNA ligase, plasmids, DNA polymerase, promoters and fluorescent markers; gene editing; PCR (Taq polymerase); gel electrophoresis; microarrays; sequence databases (19.1.1–19.1.11).'],
['19.2 Genetic technology applied to medicine', 'Supplement', 'Explain recombinant proteins (insulin, factor VIII, adenosine deaminase), genetic screening (BRCA1/BRCA2, Huntington’s, cystic fibrosis), gene therapy (SCID, inherited eye diseases), and social/ethical issues (19.2.1–19.2.4).'],
['19.3 Genetically modified organisms in agriculture', 'Supplement', 'Explain GM crops/animals (GM salmon, herbicide-resistant soybean, insect-resistant cotton) for food security and discuss ethical and social implications of GMOs (19.3.1–19.3.2).'],
],
],
]);