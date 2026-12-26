import type { SeedTier, SeedTopic } from './seed-0580';

type RawRow = [subtopic: string, tier: SeedTier, text: string];

function buildTopics(
  prefix: 'as-level:9702' | 'a-level:9702',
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

export const AS_9702_TOPICS: SeedTopic[] = buildTopics('as-level:9702', [
  [
    1,
    'Physical quantities and units',
    [
      ['1.1 Physical quantities', 'Core', 'Understand that physical quantities consist of numerical magnitude and unit, and make reasonable estimates of syllabus quantities (1.1.1–1.1.2).'],
      ['1.2 SI units', 'Core', 'Recall SI base units (kg, m, s, A, K), express derived units in base units, check equation homogeneity, and use prefixes from pico (p) to tera (T) (1.2.1–1.2.4).'],
      ['1.3 Errors and uncertainties', 'Core', 'Explain systematic (including zero) and random errors, distinguish precision vs accuracy, and combine absolute or percentage uncertainties by simple addition (1.3.1–1.3.3).'],
      ['1.4 Scalars and vectors', 'Core', 'Distinguish scalar and vector quantities with syllabus examples, add/subtract coplanar vectors, and resolve a vector into two perpendicular components (1.4.1–1.4.3).'],
    ],
  ],
  [
    2,
    'Kinematics',
    [
      ['2.1 Equations of motion', 'Core', 'Define/use distance, displacement, speed, velocity and acceleration; use graphs (area under v–t, gradients of s–t and v–t); derive and solve uniformly accelerated motion equations including free fall; describe free-fall experiment and 2D projectile motion (2.1.1–2.1.9).'],
    ],
  ],
  [
    3,
    'Dynamics',
    [
      ['3.1 Momentum and Newton’s laws of motion', 'Core', 'Understand mass as resistance to change in motion, use F = ma, define linear momentum p = mv and force as rate of change of momentum, apply Newton’s laws, and use weight W = mg (3.1.1–3.1.6).'],
      ['3.2 Non-uniform motion', 'Core', 'Show qualitative understanding of friction and viscous/drag forces increasing with speed, motion under gravity with air resistance, and terminal velocity (3.2.1–3.2.3).'],
      ['3.3 Linear momentum and its conservation', 'Core', 'State and apply conservation of momentum in 1D and 2D elastic/inelastic interactions; recall elastic collisions conserve total KE and equate relative speed of approach to relative speed of separation (3.3.1–3.3.4).'],
    ],
  ],
  [
    4,
    'Forces, density and pressure',
    [
      ['4.1 Turning effects of forces', 'Core', 'Treat weight as acting at the centre of gravity, define/apply moment of a force, understand a couple, and define/apply torque of a couple (4.1.1–4.1.4).'],
      ['4.2 Equilibrium of forces', 'Core', 'State and apply the principle of moments, equilibrium conditions (zero resultant force and zero resultant torque), and vector triangles for coplanar forces (4.2.1–4.2.3).'],
      ['4.3 Density and pressure', 'Core', 'Define/use density and pressure, derive and use hydrostatic pressure Δp = ρgΔh, explain upthrust from pressure difference, and calculate upthrust F = ρgV (4.3.1–4.3.6).'],
    ],
  ],
  [
    5,
    'Work, energy and power',
    [
      ['5.1 Energy conservation', 'Core', 'Use work done = force × displacement in direction of force, conservation of energy, efficiency, power P = W/t, and derive/use P = Fv (5.1.1–5.1.7).'],
      ['5.2 Gravitational potential energy and kinetic energy', 'Core', 'Derive and recall ΔEP = mgΔh in a uniform gravitational field and EK = ½mv² from the equations of motion (5.2.1–5.2.4).'],
    ],
  ],
  [
    6,
    'Deformation of solids',
    [
      ['6.1 Stress and strain', 'Core', 'Use tensile/compressive load, extension, compression, limit of proportionality, Hooke’s law, k = F/x, stress, strain and Young modulus, and describe measuring Young modulus of a wire (6.1.1–6.1.6).'],
      ['6.2 Elastic and plastic behaviour', 'Core', 'Use elastic/plastic deformation and elastic limit; find work done from area under force–extension graph; recall and use EP = ½Fx = ½kx² within limit of proportionality (6.2.1–6.2.4).'],
    ],
  ],
  [
    7,
    'Waves',
    [
      ['7.1 Progressive waves', 'Core', 'Use displacement, amplitude, phase difference, period, frequency, wavelength and speed; use CRO time-base and y-gain; derive/use v = fλ; use intensity = power/area and intensity ∝ amplitude² (7.1.1–7.1.7).'],
      ['7.2 Transverse and longitudinal waves', 'Core', 'Compare transverse and longitudinal waves and analyse/interpret graphical representations of both (7.2.1–7.2.2).'],
      ['7.3 Doppler effect for sound waves', 'Core', 'Understand observed frequency shift for a moving sound source and stationary observer, and use fo = fs v / (v ± vs) (7.3.1–7.3.2).'],
      ['7.4 Electromagnetic spectrum', 'Core', 'State EM waves are transverse travelling at speed c in free space, recall approximate wavelengths from radio to γ-rays, and recall visible range 400–700 nm (7.4.1–7.4.3).'],
      ['7.5 Polarisation', 'Core', 'Understand polarisation occurs only with transverse waves, and recall/use Malus’s law I = I0 cos²θ for plane-polarised EM waves through polarising filter(s) (7.5.1–7.5.2).'],
    ],
  ],
  [
    8,
    'Superposition',
    [
      ['8.1 Stationary waves', 'Core', 'Apply the principle of superposition, describe microwave/string/air-column stationary wave demos, explain formation graphically with nodes/antinodes, and determine wavelength (8.1.1–8.1.4).'],
      ['8.2 Diffraction', 'Core', 'Explain diffraction and describe experiments showing the qualitative effect of gap width relative to wavelength (8.2.1–8.2.2).'],
      ['8.3 Interference', 'Core', 'Understand interference, coherence and fringe visibility conditions, describe two-source demos (water, sound, light, microwaves), and recall/use λ = ax/D (8.3.1–8.3.4).'],
      ['8.4 The diffraction grating', 'Core', 'Recall and use d sin θ = nλ and describe using a diffraction grating to determine the wavelength of light (8.4.1–8.4.2).'],
    ],
  ],
  [
    9,
    'Electricity',
    [
      ['9.1 Electric current', 'Core', 'Understand electric current as flow of quantised charge carriers, recall/use Q = It, and use I = Anvq (9.1.1–9.1.4).'],
      ['9.2 Potential difference and power', 'Core', 'Define potential difference as energy transferred per unit charge, recall/use V = W/Q, and recall/use P = VI, P = I²R and P = V²/R (9.2.1–9.2.3).'],
      ['9.3 Resistance and resistivity', 'Core', 'Define resistance, use V = IR, sketch I–V curves (metallic conductor, diode, filament lamp), state Ohm’s law, use R = ρL/A, and describe LDR and NTC thermistor behaviour (9.3.1–9.3.8).'],
    ],
  ],
  [
    10,
    'D.C. circuits',
    [
      ['10.1 Practical circuits', 'Core', 'Recall/use syllabus circuit symbols, draw/interpret circuit diagrams, define e.m.f., distinguish e.m.f. vs p.d., and explain internal resistance effects on terminal p.d. (10.1.1–10.1.5).'],
      ['10.2 Kirchhoff’s laws', 'Core', 'Recall Kirchhoff’s first (charge conservation) and second (energy conservation) laws, derive and use series and parallel resistor formulae, and solve simple circuits (10.2.1–10.2.7).'],
      ['10.3 Potential dividers', 'Core', 'Understand potential dividers, potentiometer p.d. comparison, galvanometer null methods, and thermistor/LDR potential dividers (10.3.1–10.3.4).'],
    ],
  ],
  [
    11,
    'Particle physics',
    [
      ['11.1 Atoms, nuclei and radiation', 'Core', 'Infer nuclear model from α-scattering; use nuclide notation, charge/nucleon conservation, α/β−/β+/γ properties, antiparticles, (anti)neutrinos and β energy spectra, decay equations, and unified atomic mass unit u (11.1.1–11.1.12).'],
      ['11.2 Fundamental particles', 'Core', 'Recall six quark flavours and charges (and antiquarks), proton/neutron quark composition, baryons (3 quarks) vs mesons (quark + antiquark), quark changes in β−/β+ decay, and electrons/neutrinos as leptons (11.2.1–11.2.6).'],
    ],
  ],
]);

export const A_LEVEL_9702_TOPICS: SeedTopic[] = buildTopics('a-level:9702', [
  [
    12,
    'Motion in a circle',
    [
      ['12.1 Kinematics of uniform circular motion', 'Supplement', 'Define the radian, express angular displacement in radians, use angular speed, and recall/use ω = 2π/T and v = rω (12.1.1–12.1.3).'],
      ['12.2 Centripetal acceleration', 'Supplement', 'Relate constant perpendicular force to centripetal acceleration at constant angular speed, and recall/use a = rω², a = v²/r, F = mrω² and F = mv²/r (12.2.1–12.2.4).'],
    ],
  ],
  [
    13,
    'Gravitational fields',
    [
      ['13.1 Gravitational field', 'Supplement', 'Define gravitational field as force per unit mass and represent gravitational fields with field lines (13.1.1–13.1.2).'],
      ['13.2 Gravitational force between point masses', 'Supplement', 'Treat uniform spheres as point masses externally, use F = Gm1m2/r², analyse circular orbits, and state geostationary orbit properties (24 h, west to east, above Equator) (13.2.1–13.2.4).'],
      ['13.3 Gravitational field of a point mass', 'Supplement', 'Derive, recall and use g = GM/r², and explain why g is approximately constant near Earth’s surface (13.3.1–13.3.3).'],
      ['13.4 Gravitational potential', 'Supplement', 'Define gravitational potential, use φ = −GM/r, and use gravitational potential energy EP = −GMm/r (13.4.1–13.4.3).'],
    ],
  ],
  [
    14,
    'Temperature',
    [
      ['14.1 Thermal equilibrium', 'Supplement', 'Understand thermal energy transfer from higher to lower temperature and equal temperature in thermal equilibrium (14.1.1–14.1.2).'],

['14.2 Temperature scales', 'Supplement', 'Use thermometric properties, explain independence of thermodynamic scale from substance properties, convert T/K = θ/°C + 273.15, and define absolute zero (0 K) (14.2.1–14.2.4).'],
['14.3 Specific heat capacity and specific latent heat', 'Supplement', 'Define and use specific heat capacity and specific latent heat of fusion and vaporisation (14.3.1–14.3.2).'],
],
],
[
15,
'Ideal gases',
[
['15.1 The mole', 'Supplement', 'Use amount of substance (SI base unit mol) and molar quantities via the Avogadro constant NA (15.1.1–15.1.2).'],
['15.2 Equation of state', 'Supplement', 'Define ideal gas (pV ∝ T), recall/use pV = nRT and pV = NkT, and recall Boltzmann constant k = R/NA (15.2.1–15.2.3).'],
['15.3 Kinetic theory of gases', 'Supplement', 'State kinetic theory assumptions, derive/use pV = (1/3)Nm<c²>, define cr.m.s. = √<c²>, and deduce/use average translational kinetic energy (3/2)kT (15.3.1–15.3.4).'],
],
],
[
16,
'Thermodynamics',
[
['16.1 Internal energy', 'Supplement', 'Understand internal energy as sum of random molecular kinetic and potential energies, and link temperature rise to increased internal energy (16.1.1–16.1.2).'],
['16.2 The first law of thermodynamics', 'Supplement', 'Recall/use W = pΔV (work done by vs on gas) and the first law ΔU = q + W (16.2.1–16.2.2).'],
],
],
[
17,
'Oscillations',
[
['17.1 Simple harmonic oscillations', 'Supplement', 'Use displacement, amplitude, period, frequency, angular frequency and phase difference; use a = −ω²x, x = x0 sin ωt, v = v0 cos ωt and v = ±ω√(x0² − x²); interpret x–t, v–t and a–t graphs (17.1.1–17.1.5).'],
['17.2 Energy in simple harmonic motion', 'Supplement', 'Describe KE–PE interchange during SHM and recall/use total energy E = ½mω²x0² (17.2.1–17.2.2).'],
['17.3 Damped and forced oscillations, resonance', 'Supplement', 'Understand damping from resistive forces, sketch light/critical/heavy damping x–t graphs, and explain resonance at natural frequency (17.3.1–17.3.3).'],
],
],
[
18,
'Electric fields',
[
['18.1 Electric fields and field lines', 'Supplement', 'Define electric field as force per unit positive charge, recall/use F = qE, and draw electric field lines (18.1.1–18.1.3).'],
['18.2 Uniform electric fields', 'Supplement', 'Recall/use E = ΔV/Δd between parallel plates and describe charged-particle motion in a uniform electric field (18.2.1–18.2.2).'],
['18.3 Electric force between point charges', 'Supplement', 'Treat charged conducting spheres as point charges externally and recall/use Coulomb’s law F = Q1Q2/(4πε0r²) (18.3.1–18.3.2).'],
['18.4 Electric field of a point charge', 'Supplement', 'Recall and use E = Q/(4πε0r²) for a point charge in free space (18.4.1).'],
['18.5 Electric potential', 'Supplement', 'Define electric potential, relate E to negative potential gradient, use V = Q/(4πε0r), and use EP = Qq/(4πε0r) (18.5.1–18.5.4).'],
],
],
[
19,
'Capacitance',
[
['19.1 Capacitors and capacitance', 'Supplement', 'Define capacitance (isolated spheres and parallel-plate capacitors), recall/use C = Q/V, and derive/use series and parallel capacitance formulae (19.1.1–19.1.4).'],
['19.2 Energy stored in a capacitor', 'Supplement', 'Determine stored energy from area under potential–charge graph and recall/use W = ½QV = ½CV² (19.2.1–19.2.2).'],
['19.3 Discharging a capacitor', 'Supplement', 'Analyse capacitor discharge graphs, recall/use time constant τ = RC, and use x = x0 e^(−t/RC) for current, charge or p.d. (19.3.1–19.3.3).'],
],
],
[
20,
'Magnetic fields',
[
['20.1 Concept of a magnetic field', 'Supplement', 'Understand magnetic fields from moving charges or permanent magnets and represent them with field lines (20.1.1–20.1.2).'],
['20.2 Force on a current-carrying conductor', 'Supplement', 'Recall/use F = BIL sin θ with Fleming’s left-hand rule and define magnetic flux density (20.2.1–20.2.3).'],
['20.3 Force on a moving charge', 'Supplement', 'Use F = BQv sin θ, derive/use Hall voltage VH = BI/(ntq) and Hall probes, describe circular motion in uniform B-fields, and explain crossed E/B velocity selection (20.3.1–20.3.6).'],
['20.4 Magnetic fields due to currents', 'Supplement', 'Sketch B-field patterns (long straight wire, flat circular coil, solenoid with ferrous core) and explain forces between current-carrying conductors (20.4.1–20.4.3).'],
['20.5 Electromagnetic induction', 'Supplement', 'Define and use magnetic flux Φ = BA and flux linkage, explain induction experiments, and recall/use Faraday’s and Lenz’s laws (20.5.1–20.5.5).'],
],
],
[
21,
'Alternating currents',
[
['21.1 Characteristics of alternating currents', 'Supplement', 'Use period, frequency, peak value, x = x0 sin ωt, mean power = ½ maximum power in resistive load, and Ir.m.s. = I0/√2, Vr.m.s. = V0/√2 (21.1.1–21.1.4).'],
['21.2 Rectification and smoothing', 'Supplement', 'Distinguish half-wave (single diode) and full-wave (four-diode bridge) rectification graphs, and analyse capacitor/load-resistance smoothing (21.2.1–21.2.4).'],
],
],
[
22,
'Quantum physics',
[
['22.1 Energy and momentum of a photon', 'Supplement', 'Understand particulate photon quanta, recall/use E = hf, use the electronvolt (eV), and use photon momentum p = E/c (22.1.1–22.1.5).'],
['22.2 Photoelectric effect', 'Supplement', 'Use threshold frequency/wavelength and work function Φ, recall/use hf = Φ + ½mvmax², and explain intensity effects on KEmax vs photocurrent (22.2.1–22.2.5).'],
['22.3 Wave–particle duality', 'Supplement', 'Contrast photoelectric and interference/diffraction evidence, interpret electron diffraction qualitatively, and recall/use de Broglie wavelength λ = h/p (22.3.1–22.3.4).'],
['22.4 Energy levels in atoms and line spectra', 'Supplement', 'Understand discrete atomic energy levels, emission and absorption line spectra, and recall/use hf = E1 − E2 (22.4.1–22.4.3).'],
],
],
[
23,
'Nuclear physics',
[
['23.1 Mass defect and nuclear binding energy', 'Supplement', 'Recall/use E = mc², write nuclear reaction equations, define mass defect and binding energy, sketch BE/nucleon vs A, explain fission/fusion, and use E = c²Δm (23.1.1–23.1.7).'],
['23.2 Radioactive decay', 'Supplement', 'Explain spontaneous/random decay from count-rate fluctuations, define/use A = λN, half-life and λ = 0.693/t1/2, and sketch/use x = x0 e^(−λt) (23.2.1–23.2.6).'],
],
],
[
24,
'Medical physics',
[
['24.1 Production and use of ultrasound', 'Supplement', 'Explain piezo-electric transducers, pulse-echo tissue imaging, specific acoustic impedance Z = ρc, reflection coefficient IR/I0 = (Z1 − Z2)²/(Z1 + Z2)², and attenuation I = I0 e^(−μx) (24.1.1–24.1.6).'],
['24.2 Production and use of X-rays', 'Supplement', 'Explain X-ray production and minimum wavelength from accelerating p.d., imaging contrast, attenuation I = I0 e^(−μx), and 3D CT scan reconstruction (24.2.1–24.2.4).'],
['24.3 PET scanning', 'Supplement', 'Explain β+ tracers, electron–positron annihilation conserving mass–energy and momentum, gamma-pair energy calculation, and arrival-time image reconstruction (24.3.1–24.3.6).'],
],
],
[
25,
'Astronomy and cosmology',
[
['25.1 Standard candles', 'Supplement', 'Define luminosity, recall/use inverse-square law F = L/(4πd²), and explain using standard candles to find galaxy distances (25.1.1–25.1.4).'],
['25.2 Stellar radii', 'Supplement', 'Recall/use Wien’s displacement law λmax ∝ 1/T and Stefan–Boltzmann law L = 4πσr²T⁴ to estimate stellar surface temperature and radius (25.2.1–25.2.3).'],
['25.3 Hubble’s law and the Big Bang theory', 'Supplement', 'Interpret redshifted spectra from distant objects, use Δλ/λ ≈ Δf/f ≈ v/c, and recall/use Hubble’s law v ≈ H0d in SI units linked to cosmic expansion and the Big Bang theory (25.3.1–25.3.4).'],
],
],
])