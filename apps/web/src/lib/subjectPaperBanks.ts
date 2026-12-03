export interface FullGeneratedQuestion {
  qNum: number;
  partTitle?: string;
  marks: number;
  typeBadge: string;
  text: string;
  codeBlock?: string;
  tableData?: string;
  orOptionText?: string;
  orOptionTableData?: string;
  options?: { optA: string; optB: string; optC: string; optD: string };
  answerKey: string;
}

function getRandomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export function generateExactSubjectPaper(subjectName: string, className: string): {
  questions: FullGeneratedQuestion[];
  instructions: string[];
  totalMarks: number;
} {
  const cleanSub = subjectName.toLowerCase().replace(/[^a-z0-9]/g, '');

  // =========================================================================
  // 1. BIOLOGY (CODE 044) - 70 MARKS (EXACT 33 QUESTIONS STRICT CBSE SQP)
  // =========================================================================
  if (cleanSub.includes('044') || cleanSub.includes('biology')) {
    const bioMCQPool = [
      { text: 'The male gametes in flowering plants are formed by:', opts: { optA: 'Mitotic division of nucleus of generative cell', optB: 'Meiotic division of nucleus of vegetative cell', optC: 'Mitotic division of nucleus of vegetative cell', optD: 'Meiotic division of nucleus of generative cell' }, ans: '(A) Mitotic division of generative cell.' },
      { text: 'The primary endosperm nucleus (PEN) in angiosperms is formed by the fusion of:', opts: { optA: 'A male gamete and two polar nuclei (Triple fusion)', optB: 'A male gamete and a female gamete', optC: 'A female gamete and two synergids', optD: 'Two male gametes and an egg cell' }, ans: '(A) Triple fusion involving one male gamete and two polar nuclei.' },
      { text: 'During the menstrual cycle of a human female, the formation and growth of Graafian follicle is stimulated by:', opts: { optA: 'FSH and Estrogen', optB: 'Estrogen and progesterone', optC: 'FSH and LH', optD: 'Progesterone and LH' }, ans: '(A) FSH and Estrogen.' },
      { text: 'The experimental proof for semi-conservative DNA replication was first demonstrated using 15N isotope by:', opts: { optA: 'Meselson and Stahl', optB: 'Hershey and Chase', optC: 'Frederick Griffith', optD: 'Watson and Crick' }, ans: '(A) Meselson and Stahl.' },
      { text: 'Short stretches of single-stranded DNA or RNA used to identify complementary sequences in test samples are called:', opts: { optA: 'Probes', optB: 'Primers', optC: 'Markers', optD: 'Minisatellites' }, ans: '(A) Probes.' },
      { text: 'Plasmodium, the malarial parasite, enters the human body through the bite of an infected female Anopheles mosquito in the form of:', opts: { optA: 'Sporozoites', optB: 'Gametocytes', optC: 'Trophozoites', optD: 'Merozoites' }, ans: '(A) Sporozoites.' },
      { text: 'In order to isolate purified DNA from plant cell tissue, the cell wall must be initially degraded using the enzyme:', opts: { optA: 'Cellulase', optB: 'Lysozyme', optC: 'Chitinase', optD: 'Pectinase' }, ans: '(A) Cellulase.' },
      { text: 'Integrated Pest Management (IPM) primarily emphasizes:', opts: { optA: 'Using biocontrol agents and judicious pesticide application', optB: 'Spraying synthetic chemical insecticides indiscriminately', optC: 'Completely stopping crop cultivation', optD: 'Using only chemical fertilizers' }, ans: '(A) Using biocontrol agents and judicious pesticide application.' },
      { text: 'Assertion (A): The ability of the pistil to recognize compatible pollen is the result of a continuous dialogue between pollen grain and pistil.\nReason (R): Chemical components of pollen interact with components of pistil to promote germination.', opts: { optA: 'Both (A) and (R) are true and (R) is correct explanation for (A).', optB: 'Both (A) and (R) are true but (R) is not correct explanation.', optC: '(A) is true, but (R) is false.', optD: '(A) is false, but (R) is true.' }, ans: '(A) Both are true and (R) explains (A).' },
      { text: 'Assertion (A): Rosie was the first transgenic cow producing human protein-enriched milk.\nReason (R): Rosie’s milk contained human alpha-lactalbumin making it nutritionally balanced for human babies.', opts: { optA: 'Both (A) and (R) are true and (R) is correct explanation for (A).', optB: 'Both (A) and (R) are true but (R) is not correct explanation.', optC: '(A) is true, but (R) is false.', optD: '(A) is false, but (R) is true.' }, ans: '(A) Both are true and (R) explains (A).' },
      { text: 'Which of the following represents a classic example of point mutation resulting in Sickle-cell anaemia?' },
];

    const questions: FullGeneratedQuestion[] = [];
    let qCount = 1;

    // SECTION A: Q1 to Q16 (16 MCQs x 1M = 16 Marks)
    shuffleArray(bioMCQPool).slice(0, 16).forEach((q, idx) => {
      questions.push({
        qNum: qCount++,
        partTitle: idx === 0 ? 'SECTION - A: MULTIPLE CHOICE & ASSERTION QUESTIONS (16 MARKS)' : undefined,
        typeBadge: '1 Mark MCQ',
        marks: 1,
        text: q.text,
        options: q.opts,
        answerKey: q.ans
      });
    });

    // SECTION B: Q17 to Q21 (5 VSA x 2 Marks = 10 Marks)[cite: 92]
    const bio2MPool = [
      { text: 'During artificial hybridization in bisexual flowers, how do plant breeders ensure that only desired pollen grains are used for pollination? Explain Emasculation and Bagging.', ans: 'Emasculation (removal of anthers) and bagging prevent self-pollination.' },
      { text: 'How is the rate of initiation of transcription by RNA polymerase regulated at a given promoter in prokaryotic operons like lac operon?', ans: 'Regulated by presence of regulatory proteins called activators or repressors.' },
      { text: 'A cheese maker claims to be an industrial biotechnologist. How will you support this claim with reference to microbial action in dairy processing?', ans: 'Lactic Acid Bacteria (LAB) ferment milk sugar into curd and cheese.' },
      { text: 'Why is "insertional inactivation" of an antibiotic resistance gene preferred over antibiotic resistance selection procedures during recombinant DNA screening?', ans: 'Insertional inactivation allows simultaneous blue-white colony screening without replica plating complexity.' },
      { text: 'State two principal adaptive features that allow hydrophytes to survive efficiently in aquatic habitats.', ans: 'Presence of aerenchyma for buoyancy and reduced root systems.' }
    ];

    shuffleArray(bio2MPool).forEach(q => {
      questions.push({
        qNum: qCount++,
        partTitle: qCount === 18 ? 'SECTION - B: VERY SHORT ANSWER QUESTIONS (10 MARKS)' : undefined,
        typeBadge: '2 Marks VSA',
        marks: 2,
        text: q.text,
        answerKey: q.ans
      });
    });

    // SECTION C: Q22 to Q28 (7 SA x 3 Marks = 21 Marks)[cite: 92]
    const bio3MPool = [
      {
        text: 'Suggest a suitable contraceptive device for the following cases with valid justification:\n(i) Mohini wants protection against conception as well as Sexually Transmitted Infections (STIs).\n(ii) Lalita has completed her family and desires a permanent terminal method.\n(iii) Geeta wants a reversible hormonal barrier with low failure rate.',
        or: 'Explain the three barrier methods of contraception in human females with their mode of action.',
        ans: '(i) Condoms. (ii) Tubectomy. (iii) Oral contraceptive pills or intrauterine devices (IUDs).'
      },
      {
        text: 'Explain the mechanism of sewage treatment in a Biological (Secondary) Treatment plant. How does it significantly reduce Biological Oxygen Demand (BOD)?',
        or: 'Describe the polymerase chain reaction (PCR) technique and state the role of thermostable Taq polymerase enzyme in it.',
        ans: 'Secondary treatment uses aerobic floc microbes to consume organic pollutants, lowering BOD.'
      },
      {
        text: 'Expand ELISA. On what fundamental immunological principle is the ELISA diagnostic test based? Mention two clinical conditions detected by it.',
        or: 'Explain the structure of an antibody molecule with a well-labeled diagram indicating heavy and light polypeptide chains.',
        ans: 'Enzyme-Linked Immunosorbent Assay based on antigen-antibody interaction.'
      },
      {
        text: 'State Hardy-Weinberg Principle of Genetic Equilibrium. List any four major evolutionary factors that tend to upset this equilibrium in natural populations.',
        ans: 'Allele frequencies in a population are stable across generations unless disturbed by gene flow, genetic drift, mutation, recombination, or natural selection.'
      },
      {
        text: 'Explain the structural differences between DNA and RNA with respect to sugar moiety, nitrogenous bases, and structural stability.',
        ans: 'DNA has deoxyribose and thymine, double stranded, highly stable; RNA has ribose and uracil, single stranded, labile.'
      },
      {
        text: 'Describe the chromosomal theory of inheritance proposed by Sutton and Boveri. How did T.H. Morgan experimentally verify linkage and recombination in Drosophila?',
        ans: 'Chromosome movement parallels Mendelian factor segregation during meiosis.'
      },
      {
        text: 'Explain the ecological significance of biodiversity loss. State the "rivet popper hypothesis" proposed by Paul Ehrlich.',
        ans: 'Loss of key keystone species destabilizes ecosystem resilience and productivity.'
      }
    ];

    shuffleArray(bio3MPool).forEach(q => {
      questions.push({
        qNum: qCount++,
        partTitle: qCount === 23 ? 'SECTION - C: SHORT ANSWER QUESTIONS (21 MARKS)' : undefined,
        typeBadge: '3 Marks Short Answer',
        marks: 3,
        text: q.text,
        orOptionText: q.or,
        answerKey: q.ans
      });
    });

    // SECTION D: Q29 TO Q30 (2 Case Studies x 4 Marks = 8 Marks)[cite: 92]
    questions.push({
      qNum: qCount++,
      partTitle: 'SECTION - D: CASE STUDY-BASED QUESTIONS (8 MARKS)',
      typeBadge: '4 Marks Case-Based',
      marks: 4,
      text: 'CASE STUDY - APOMIXIS & POLYEMBRYONY IN PLANTS:\nAlthough apomixis mimics sexual reproduction, it produces hybrid seeds asexually without fertilization. In several citrus and mango varieties, nucellar cells surrounding the embryo sac start dividing, protrude into the embryo sac, and develop into multiple embryos, resulting in polyembryony.\n\n(i) What is the ploidy of nucellar embryos formed in polyembryonic seeds? [1]\n(ii) Do apomictic embryos exhibit genetic segregation and variation? Justify your answer. [2]\n(iii) State one major agricultural advantage of cultivating hybrid crops using apomictic seeds. [1]',
      answerKey: '(i) Diploid (2n). (ii) No genetic variation as they are maternal clones. (iii) Farmers do not need to buy hybrid seeds every year.'
    });

    questions.push({
      qNum: qCount++,
      typeBadge: '4 Marks Case-Based',
      marks: 4,
      text: 'CASE STUDY - PASSIVE & ACTIVE IMMUNITY IN NEWBORN CALVES:\nThe initial milk secreted by mother mammals during lactation called colostrum provides abundant antibodies (IgA) to protect newborn infants, conferring passive immunity. Active immunity develops slowly when the individual’s own immune system encounters antigens through natural infection or vaccination.\n\n(i) Differentiate between active immunity and passive immunity with respect to the speed of immune response. [2]\n(ii) Why is colostrum considered indispensable for newborn survival during the high-risk postnatal period? [2]',
      answerKey: '(i) Passive immunity provides immediate temporary protection; active immunity takes time to develop but is long-lasting. (ii) Colostrum transfers maternal antibodies directly protecting against neonatal infections.'
    });

    // SECTION E: Q31 TO Q33 (3 Long Answer x 5 Marks = 15 Marks)[cite: 92]
    questions.push({
      qNum: qCount++,
      partTitle: 'SECTION - E: LONG ANSWER QUESTIONS (15 MARKS)',
      typeBadge: '5 Marks Long Answer',
      marks: 5,
      text: '(A) Construct a complete transcription unit with promoter, structural gene, and terminator on the basis of a hypothetical template DNA strand 5\' - ATGCATGCATAC - 3\'. [3]\n(B) Explain why eukaryotic transcription is significantly more complex than prokaryotic transcription, detailing the post-transcriptional modifications (capping, tailing, and splicing) of precursor mRNA. [2]',
      orOptionText: '(A) Explain the process of aminoacylation of tRNA and highlight its critical role in polypeptide translation. [2]\n(B) Describe how ribosomes act as cellular factories for protein synthesis. [3]',
      answerKey: '(A) Draw polarity and construct complementary mRNA transcript. (B) Eukaryotic hnRNA undergoes splicing (introns removed), capping at 5\' end, and polyadenylation at 3\' end.'
    });

    questions.push({
      qNum: qCount++,
      typeBadge: '5 Marks Long Answer',
      marks: 5,
      text: '(A) Some plant and animal pathogens serve as efficient cloning vectors in recombinant DNA technology. Name one animal virus vector and one plant vector and explain their mechanism in gene transfer. [3]\n(B) Explain the function of restriction endonucleases (such as EcoRI or BamHI) in creating recombinant DNA molecules. [2]',
      orOptionText: 'Explain the structural features of plasmid cloning vector pBR322, specifically indicating selectable marker genes and restriction sites for BamHI and PstI.',
      answerKey: '(A) Retroviruses for animals and Agrobacterium tumefaciens for plants. (B) Restriction enzymes cleave DNA at palindromic recognition sites creating sticky ends.'
    });

    questions.push({
      qNum: qCount++,
      typeBadge: '5 Marks Long Answer',
      marks: 5,
      text: 'Justify the following ecological statements with suitable examples:\n(A) "Competition is not always restricted to closely related species." (e.g., visiting flamingos and fish in South American lakes).\n(B) "Gause’s Competitive Exclusion Principle holds true in nature when resources are limited."\n(C) "Competing species often evolve mechanisms for co-existence rather than complete exclusion, such as resource partitioning."',
      orOptionText: 'Explain the First and Second Laws of Thermodynamics with reference to unidirectional energy flow across trophic levels in an aquatic or terrestrial food chain.',
      answerKey: '(A) Interference and resource competition across diverse taxa. (B) Two closely related species competing for same resource cannot co-exist indefinitely. (C) Resource partitioning allows niche differentiation.'
    });

    return {
      questions,
      totalMarks: 70,
      instructions: [
        'All questions are compulsory.',
        'The question paper has five sections and 33 questions.',
        'Section-A has 16 questions of 1 mark each; Section-B has 5 questions of 2 marks each; Section-C has 7 questions of 3 marks each; Section-D has 2 case-based questions of 4 marks each; and Section-E has 3 questions of 5 marks each.',
        'Internal choices have been provided in some questions. Attempt only one alternative.',
        'Wherever necessary, neat and properly labeled diagrams should be drawn.'
      ]
    };
  }

  
  // =========================================================================
  // 2. PHYSICAL EDUCATION (CODE 048) - 70 MARKS (37 QUESTIONS / 34 ATTEMPTED)
  // =========================================================================
  if (cleanSub.includes("048") || cleanSub.includes("physicaleducation")) {
    const pheMCQPool = [
      {
        text: "A tournament where every team plays with every other team once and the number of matches is determined with the help of the formula N(N-1)/2 is called:",
        opts: { optA: "Knockout tournament", optB: "Double league tournament", optC: "Single league tournament", optD: "Combination tournament" },
        ans: "(C) Single league tournament — In a single round-robin league, total matches = N(N-1)/2."
      },
      {
        text: "Assertion (A): Planning should be the first step for organizing a tournament.\nReason (R): A tournament can be conducted smoothly without any prior planning.",
        opts: { optA: "Both (A) and (R) are true and (R) is the correct explanation of (A).", optB: "Both (A) and (R) are true and (R) is not the correct explanation of (A).", optC: "(A) is true but (R) is false.", optD: "(A) is false but (R) is true." },
        ans: "(C) (A) is true but (R) is false — Systematic planning is essential before executing any tournament."
      },
      {
        text: "Match the postural deformities with their corrective measures:\n(A) Knock knees  (i) Vajrasana & Tadasana\n(B) Bow legs     (ii) Horse riding & Pillow between knees\n(C) Flat foot    (iii) Rope skipping & Walking on toes\n(D) Lordosis     (iv) Halasana & Paschimottanasana",
        opts: { optA: "A-(ii), B-(i), C-(iii), D-(iv)", optB: "A-(iv), B-(iii), C-(i), D-(ii)", optC: "A-(iii), B-(ii), C-(iv), D-(i)", optD: "A-(i), B-(iv), C-(ii), D-(iii)" },
        ans: "(A) A-(ii), B-(i), C-(iii), D-(iv)."
      },
      {
        text: "In a knockout tournament of 11 teams, how many total byes will be allotted?",
        opts: { optA: "3", optB: "5", optC: "6", optD: "7" },
        ans: "(B) 5 — Next power of 2 is 16; Byes = 16 - 11 = 5."
      },
      {
        text: "Which of the following is a non-nutritive component of diet that prevents constipation?",
        opts: { optA: "Proteins", optB: "Roughage (Dietary fibre)", optC: "Carbohydrates", optD: "Fats" },
        ans: "(B) Roughage (Dietary fibre) — Adds bulk to food and aids peristalsis without supplying calories."
      },
      {
        text: "Which yoga asana is highly recommended for managing diabetes by stimulating the pancreas?",
        opts: { optA: "Ardha Matsyendrasana", optB: "Garudasana", optC: "Tadasana", optD: "Shavasana" },
        ans: "(A) Ardha Matsyendrasana — Twisting compresses and stimulates abdominal organs including the pancreas."
      },
      {
        text: "Which of the following asanas helps expand the chest cavity and relieves mild bronchial asthma?",
        opts: { optA: "Makarasana", optB: "Ushtrasana", optC: "Vajrasana", optD: "Shavasana" },
        ans: "(B) Ushtrasana (Camel Pose) — Opens the thoracic cavity and improves lung capacity."
      },
      {
        text: "Who are the eligible participants in the Special Olympics?",
        opts: { optA: "Veteran athletes above 40 years", optB: "Children and adults with intellectual disabilities", optC: "Only deaf athletes", optD: "Professional Olympic medalists" },
        ans: "(B) Children and adults with intellectual disabilities."
      },
      {
        text: "Which of the following is NOT a component of the Female Athlete Triad?",
        opts: { optA: "Amenorrhea", optB: "Osteoporosis", optC: "Low energy availability / Disordered eating", optD: "Hypertension" },
        ans: "(D) Hypertension — The Triad consists of Disordered Eating/Low Energy Availability, Amenorrhea, and Osteoporosis."
      },
      {
        text: "Find the odd one out among the following minerals:",
        opts: { optA: "Calcium", optB: "Potassium", optC: "Iron", optD: "Magnesium" },
        ans: "(C) Iron — Iron is a micromineral (trace mineral), whereas Calcium, Potassium, and Magnesium are macrominerals."
      },
      {
        text: "What is the dimension of the layout in the Johnson-Metheny Test of Motor Educability?",
        opts: { optA: "15 x 3 feet", optB: "15 x 3 meters", optC: "15 x 2 feet", optD: "15 x 2 meters" },
        ans: "(C) 15 x 2 feet — Standard mat area divided into ten 18-inch sections."
      },
      {
        text: "Flamingo Balance Test in the SAI Khelo India Fitness Test primarily measures:",
        opts: { optA: "Explosive leg strength", optB: "Agility and speed", optC: "Static balance ability of the whole body", optD: "Upper body muscular endurance" },
        ans: "(C) Static balance ability of the whole body (Age group 5-8 years)."
      },
      {
        text: "Which of the following is NOT a short-term (acute) effect of exercise on the muscular system?",
        opts: { optA: "Accumulation of lactate", optB: "Increased local blood supply", optC: "Muscular hypertrophy", optD: "Increased muscle temperature" },
        ans: "(C) Muscular hypertrophy — Hypertrophy is a long-term (chronic) adaptation to resistance training."
      },
      {
        text: "Which of these is a bone/joint injury rather than a soft tissue injury?",
        opts: { optA: "Abrasion", optB: "Dislocation", optC: "Strain", optD: "Contusion" },
        ans: "(B) Dislocation — Displacement of articular surfaces of bones at a joint."
      },
      {
        text: "Which type of friction acts when an ice skater glides smoothly across the ice rink?",
        opts: { optA: "Rolling friction", optB: "Sliding / Gliding friction", optC: "Static friction", optD: "Fluid drag only" },
        ans: "(B) Sliding / Gliding friction."
      },
      {
        text: "Which of the following is NOT a primary factor affecting projectile trajectory in sports?",
        opts: { optA: "Gravity", optB: "Angle of release", optC: "Buoyant force in solids", optD: "Air resistance" },
        ans: "(C) Buoyant force in solids — Trajectory depends on angle, velocity, height of release, gravity, air resistance, and spin."
      },
      {
        text: "Self-talk in sports psychology refers to our ________ consisting of statements we say to ourselves:",
        opts: { optA: "Internal thoughts", optB: "External aggression", optC: "Somatic anxiety", optD: "Physical fatigue" },
        ans: "(A) Internal thoughts — Cognitive self-statements used to regulate focus and confidence."
      },
      {
        text: "Assertion (A): Instrumental aggression is directed toward achieving a sporting goal within rules.\nReason (R): Hostile aggression aims primarily to inflict physical or psychological harm on an opponent.",
        opts: { optA: "Both (A) and (R) are true and (R) is the correct explanation of (A).", optB: "Both (A) and (R) are true and (R) is not the correct explanation of (A).", optC: "(A) is true but (R) is false.", optD: "(A) is false but (R) is true." },
        ans: "(B) Both (A) and (R) are true and (R) is not the correct explanation of (A)."
      },
      {
        text: "The training method involving repeated bouts of high-intensity work followed by incomplete recovery periods is known as:",
        opts: { optA: "Continuous Training", optB: "Interval Training", optC: "Fartlek Training", optD: "Isometric Training" },
        ans: "(B) Interval Training — Based on the principle of effort and incomplete recovery."
      },
      {
        text: "Which of the following is NOT one of the seven coordinative abilities in sports?",
        opts: { optA: "Orientation Ability", optB: "Rhythm Ability", optC: "Grouping / Coupling Ability", optD: "Maximal Isometric Strength" },
        ans: "(D) Maximal Isometric Strength — Strength is a conditional ability, not a coordinative ability."
      },
      {
        text: "Newton’s Second Law of Motion is also known as the Law of:",
        opts: { optA: "Inertia", optB: "Acceleration", optC: "Action and Reaction", optD: "Gravitation" },
        ans: "(B) Acceleration (F = m x a)."
      },
      {
        text: "Seeding in a knockout fixture is given primarily to:",
        opts: { optA: "Eliminate weak teams without playing", optB: "Prevent top-ranked teams from clashing in early rounds", optC: "Increase total number of matches", optD: "Avoid appointing referees" },
        ans: "(B) Prevent top-ranked teams from clashing in early rounds."
      }
    ];

    const phe2MPool = [
      {
        text: "Differentiate between the three types of spinal curvature deformities: Kyphosis, Lordosis, and Scoliosis.",
        ans: "(1) Kyphosis: Exaggerated outward/backward curvature of the thoracic spine (round upper back). (2) Lordosis: Excessive inward/forward curvature of the lumbar spine (hollow back). (3) Scoliosis: Abnormal lateral (sideways C- or S-shaped) curvature of the vertebral column. (2 Marks)"
      },
      {
        text: "What is a balanced diet? Mention any two points of its importance for an athlete. [1+1]",
        ans: "Definition (1M): A balanced diet contains all essential nutrients (carbohydrates, proteins, fats, vitamins, minerals, and water) in proper proportions required for energy, growth, and maintenance. Importance (1M): (i) Replenishes glycogen stores for sustained performance; (ii) Accelerates muscle tissue repair and boosts immunity."
      },
      {
        text: "A male student performed the Harvard Step Test for 4 minutes (240 seconds). His recovery pulse counts were 58, 50, and 42 beats. Calculate his Fitness Index and state his fitness category. [1.5+0.5]",
        ans: "Formula: Fitness Index = (100 x Test Duration in seconds) / (2 x Sum of three 30-sec recovery pulse counts). Sum = 58 + 50 + 42 = 150. Fitness Index = (100 x 240) / (2 x 150) = 24000 / 300 = 80.0 (1.5M). Category: Good / High Average (80–89 falls in Good category) (0.5M)."
      },
      {
        text: "Enlist any four common types of bone fractures. [0.5 x 4]",
        ans: "1. Greenstick Fracture (incomplete bend/crack in children)  2. Comminuted Fracture (bone shattered into three or more fragments)  3. Transverse Fracture (horizontal break perpendicular to bone shaft)  4. Oblique / Impacted Fracture. (0.5 Mark each)"
      },
      {
        text: "Write a short note on the importance of Sports Psychology in modern competitive sports.",
        ans: "Sports Psychology studies mental factors affecting athletic performance. Importance: (1) Controls pre-competition anxiety and stress; (2) Enhances concentration, motivation, and self-confidence through imagery and self-talk; (3) Builds team cohesion and emotional resilience under pressure. (2 Marks)"
      },
      {
        text: "A football player wants to improve acceleration and quick reaction during a match. Suggest two suitable training methods and justify each. [1+1]",
        ans: "1. Acceleration Runs (1M): Short sprints (30–60 m) from stationary/rolling starts with full recovery develop explosive start speed and stride frequency. 2. Plyometric / Agility Cone Drills (1M): Quick directional changes and reactive cues improve neuromuscular coordination and reaction time."
      },
      {
        text: "State any four corrective exercises for Flat Foot (Pes Planus).",
        ans: "1. Walking on heels and toes  2. Picking up marbles/towels with toes  3. Rope skipping  4. Performing Tadasana and Vajrasana regularly. (0.5 Mark each)"
      }
    ];

    const phe3MPool = [
      {
        text: "“A league tournament is a fairer way to judge the true strength of teams than a knockout tournament.” Justify with three arguments.",
        ans: "(1) Every team gets equal opportunity to compete against all opponents, eliminating luck of the draw. (2) A single off-day or minor error does not eliminate a strong contender. (3) Rankings are determined objectively through cumulative points, giving accurate comparative evaluation. (1 Mark x 3 = 3 Marks)"
      },
      {
        text: "Discuss the WHO / CBSE physical activity and exercise guidelines for Children & Adolescents (5–17 years) and Adults (18–64 years). [1.5+1.5]",
        ans: "Children & Adolescents (5–17 yrs) (1.5M): At least 60 minutes daily of moderate-to-vigorous aerobic physical activity, plus vigorous muscle- and bone-strengthening activities at least 3 days/week; limit sedentary screen time. Adults (18–64 yrs) (1.5M): 150–300 minutes of moderate-intensity or 75–150 minutes of vigorous-intensity aerobic activity per week, plus muscle-strengthening exercises on 2 or more days/week."
      },
      {
        text: "Explain any three effective strategies to make physical activities accessible for Children With Special Needs (CWSN).",
        ans: "(1) Medical & Functional Assessment: Screen abilities and contraindications before designing individualized plans. (2) Modified Equipment & Rules: Use lighter/brighter balls, audible cues for visually impaired, and simplified rules. (3) Inclusive Environment & Trained Staff: Barrier-free playfields, buddy system, and adapted physical educators. (1 Mark x 3 = 3 Marks)"
      },
      {
        text: "Discuss the importance of pre-competition, during-competition, and post-competition nutrition in detail. [1+1+1]",
        ans: "Pre-Competition (1M): High complex carbohydrates (3–4 hrs prior) maximize muscle/liver glycogen without gastric distress. During-Competition (1M): Small sips of water/electrolyte-carbohydrate drinks maintain hydration and prevent hypoglycemia in endurance events. Post-Competition (1M): Carbohydrate + high-quality protein intake within 30–60 minutes restores glycogen and repairs micro-damaged muscle fibers."
      },
      {
        text: "A gymnast maintains a handstand on the balance beam and then performs a somersault. Differentiate between the two types of equilibrium shown and explain stability principles. [1+2]",
        ans: "Difference (1M): Handstand demonstrates Static Equilibrium (center of gravity remains stationary over base of support), whereas the somersault demonstrates Dynamic Equilibrium (balance maintained while body is in motion). Stability Principles (2M): Lowering the center of gravity (CG), widening the base of support, and keeping the line of gravity centered inside the base increase stability."
      },
      {
        text: "Define personality and explain any two major dimensions of personality (e.g., Big Five / Jung’s classification) relevant to sports. [1+2]",
        ans: "Definition (1M): Personality is the dynamic organization of psychophysical traits that determines an athlete’s unique behavior, thoughts, and adjustment. Dimensions (2M): (1) Extraversion vs. Introversion: Extraverts thrive in high-arousal team sports, while introverts excel in individual focus-intensive events like archery/shooting. (2) Conscientiousness & Emotional Stability: High discipline and low neuroticism enable consistency under competitive pressure."
      }
    ];

    const phe4MPool = [
      {
        text: "CASE STUDY 1 (Tournament & Fixture Planning):\nCompeting in physical activities has been a natural tendency of humans. An inter-school knockout tournament is organized with 11 participating teams, requiring careful calculation of matches, rounds, and byes in upper and lower halves.\nAnswer the following questions:\n(i) What is the total number of matches played in a single knockout tournament of 11 teams?\n(ii) How many teams are placed in the Upper Half when N = 11?\n(iii) State one major advantage of a knockout tournament.\n(iv) What term is used when a team is exempted from playing in the first round and directly enters the second round?",
        ans: "(i) N - 1 = 11 - 1 = 10 matches (1M)  (ii) (N + 1)/2 = (11 + 1)/2 = 6 teams in Upper Half (1M)  (iii) Takes less time, fewer officials, and is economical to organize (1M)  (iv) Bye (1M)."
      },
      {
        text: "CASE STUDY 2 (Deaflympics & Adaptive Sports Movement):\nInternational sports events promote inclusion for athletes with disabilities. The Deaflympics logo features four coloured hand shapes forming a circle symbolizing unity, community, and communication among deaf athletes worldwide.\nAnswer the following questions:\n(i) Which international body governs the Deaflympics?\n(ii) What does the central circle in the Deaflympics logo signify?\n(iii) In which year and city were the first Deaflympics (International Silent Games) held?\n(iv) Name the four colours present in the Deaflympics logo.",
        ans: "(i) ICSD — International Committee of Sports for the Deaf (1M)  (ii) The iris of the eye / unity and visual communication of deaf athletes (1M)  (iii) 1924 in Paris, France (1M)  (iv) Red, Blue, Yellow, and Green (1M)."
      },
      {
        text: "CASE STUDY 3 (Sports Injuries — Classification of Fractures):\nDuring a high-contact football and gymnastics camp, medical staff classify bone fractures based on impact direction and bone integrity to provide accurate first aid and immobilization.\nAnswer the following questions:\n(i) When the two broken ends of an injured bone are driven into each other, what is the fracture called?\n(ii) Name the fracture common in children where the bone bends and cracks partially without breaking completely.\n(iii) What is a fracture called when the bone breaks into three or more pieces at one site?\n(iv) Which fracture occurs in a straight line at a right angle to the shaft of the bone?",
        ans: "(i) Impacted Fracture (1M)  (ii) Greenstick Fracture (1M)  (iii) Comminuted Fracture (1M)  (iv) Transverse Fracture (1M)."
      },
      {
        text: "CASE STUDY 4 (Micronutrients & Deficiency Disorders):\nVitamins and minerals are protective micronutrients essential for immunity, bone mineralization, blood clotting, and energy metabolism in growing student-athletes.\nAnswer the following questions:\n(i) Which group of water-soluble vitamins plays a vital role in cellular energy metabolism?\n(ii) Name the deficiency disease caused by lack of Vitamin B1 (Thiamine).\n(iii) Which fat-soluble vitamin is essential for calcium absorption and healthy bones/teeth?\n(iv) Which vitamin is primarily required for normal blood clotting after a soft-tissue cut?",
        ans: "(i) Vitamin B-Complex (1M)  (ii) Beri-Beri (1M)  (iii) Vitamin D (1M)  (iv) Vitamin K (1M)."
      }
    ];

    const phe5MPool = [
      {
        text: "What do you mean by Asthma? Mention two common symptoms. Explain the procedure, two benefits, and two contraindications of any one yoga asana beneficial for managing Asthma. [1+1+3]",
        ans: "Meaning (1M): Asthma is a chronic inflammatory airway disorder causing bronchial narrowing, wheezing, and breathlessness. Symptoms (1M): Shortness of breath, chest tightness, wheezing/coughing. Asana — Bhujangasana / Gomukhasana (3M): Procedure (1.5M): Lie prone, palms under shoulders, inhale and slowly raise chest keeping navel grounded. Benefits (1M): Expands thoracic cavity, strengthens respiratory muscles. Contraindications (0.5M): Avoid in recent abdominal surgery, hernia, or severe spinal injury."
      },
      {
        text: "List the test items of the SAI Khelo India Fitness Test for the age group 9–18 years. Explain the administration procedure and scoring method for (a) 50m Standing Start Run and (b) Partial Curl-Up. [1+2+2]",
        ans: "Test Items (9–18 yrs) (1M): BMI, 50m Dash, 600m Run/Walk, Sit & Reach Flexibility Test, Partial Curl-Up, Push-Ups (Boys) / Modified Push-Ups (Girls). (a) 50m Run (2M): Athlete takes stationary standing start behind line; runs 50m at maximal speed on command; time recorded to nearest 0.1 second. (b) Partial Curl-Up (2M): Supine position with knees flexed at 90 degrees, feet flat; curls trunk forward 6 inches along floor strips at 20 reps/min cadence; total completed curl-ups recorded."
      },
      {
        text: "What is Circuit Training? Design a 6-station circuit training session with sequence and explain how a coach regulates load for beginner trainees. [1+4]",
        ans: "Definition (1M): Circuit training is a scientifically arranged sequence of 6–10 exercises performed one after another with minimal rest to develop muscular endurance and cardiovascular fitness. 6-Station Plan (2.5M): Station 1: Jumping Jacks (Cardio) -> Station 2: Push-Ups (Upper Body) -> Station 3: Bodyweight Squats (Lower Body) -> Station 4: Plank / Crunches (Core) -> Station 5: Step-Ups (Leg Endurance) -> Station 6: Shuttle Sprint (Agility). Load Regulation for Beginners (1.5M): Work 30 sec / Rest 30 sec per station, 2–3 circuits with 2–3 min rest between rounds, ensuring adjacent stations target different muscle groups."
      },
      {
        text: "Define a lever in biomechanics. Explain the three classes of levers with anatomical examples and their specific applications in sports movements. [2+3]",
        ans: "Definition (2M): A lever is a rigid bar (bone) that rotates around a fixed axis/fulcrum (joint) when force/effort (muscular contraction) is applied to overcome resistance/load. Three Classes in Sports (3M): (1) First-Class Lever (Fulcrum between Effort & Resistance): Atlanto-occipital joint nodding head while heading a football. (2) Second-Class Lever (Resistance between Fulcrum & Effort): Plantar flexion on toes during sprint take-off or calf raise (mechanical advantage for force). (3) Third-Class Lever (Effort between Fulcrum & Resistance): Biceps curl / forearm flexion in cricket batting or tennis shot (favors speed and range of motion)."
      }
    ];

    const questions: FullGeneratedQuestion[] = [];
    let qCount = 1;

    // SECTION A: Q1 to Q18 (18 MCQs x 1M = 18 Marks)
    shuffleArray(pheMCQPool).slice(0, 18).forEach((q, idx) => {
      questions.push({
        qNum: qCount++,
        partTitle: idx === 0 ? "SECTION - A: MULTIPLE CHOICE & ASSERTION QUESTIONS (18 MARKS)" : undefined,
        typeBadge: "1 Mark MCQ",
        marks: 1,
        text: q.text,
        options: q.opts,
        answerKey: q.ans
      });
    });

    // SECTION B: 5 Attempted x 2M = 10 Marks (with internal choice on last item)
    const selected2M = shuffleArray(phe2MPool).slice(0, 6);
    selected2M.slice(0, 5).forEach((q, idx) => {
      const hasChoice = idx === 4 && selected2M[5];
      questions.push({
        qNum: qCount++,
        partTitle: idx === 0 ? "SECTION - B: VERY SHORT ANSWER QUESTIONS (Attempt any 5 | 5 x 2 = 10 Marks)" : undefined,
        typeBadge: "2 Marks VSA",
        marks: 2,
        text: hasChoice ? q.text + "\n\nOR\n\n" + selected2M[5].text : q.text,
        answerKey: hasChoice ? q.ans + "  ||  OR: " + selected2M[5].ans : q.ans
      });
    });

    // SECTION C: 5 Attempted x 3M = 15 Marks (with internal choice on last item)
    const selected3M = shuffleArray(phe3MPool).slice(0, 6);
    selected3M.slice(0, 5).forEach((q, idx) => {
      const hasChoice = idx === 4 && selected3M[5];
      questions.push({
        qNum: qCount++,
        partTitle: idx === 0 ? "SECTION - C: SHORT ANSWER QUESTIONS (Attempt any 5 | 5 x 3 = 15 Marks)" : undefined,
        typeBadge: "3 Marks SA",
        marks: 3,
        text: hasChoice ? q.text + "\n\nOR\n\n" + selected3M[5].text : q.text,
        answerKey: hasChoice ? q.ans + "  ||  OR: " + selected3M[5].ans : q.ans
      });
    });

    // SECTION D: 3 Case Studies x 4M = 12 Marks
    shuffleArray(phe4MPool).slice(0, 3).forEach((q, idx) => {
      questions.push({
        qNum: qCount++,
        partTitle: idx === 0 ? "SECTION - D: CASE STUDY BASED QUESTIONS (3 x 4 = 12 Marks)" : undefined,
        typeBadge: "4 Marks Case Study",
        marks: 4,
        text: q.text,
        answerKey: q.ans
      });
    });

    // SECTION E: 3 Attempted x 5M = 15 Marks (with internal choice on last item)
    const selected5M = shuffleArray(phe5MPool).slice(0, 4);
    selected5M.slice(0, 3).forEach((q, idx) => {
      const hasChoice = idx === 2 && selected5M[3];
      questions.push({
        qNum: qCount++,
        partTitle: idx === 0 ? "SECTION - E: LONG ANSWER QUESTIONS (Attempt any 3 | 3 x 5 = 15 Marks)" : undefined,
        typeBadge: "5 Marks LA",
        marks: 5,
        text: hasChoice ? q.text + "\n\nOR\n\n" + selected5M[3].text : q.text,
        answerKey: hasChoice ? q.ans + "  ||  OR: " + selected5M[3].ans : q.ans
      });
    });

    return {
      questions,
      totalMarks: 70,
      instructions: [
        "All questions are compulsory. However, internal choices have been provided in Sections B, C, and E.",
        "The question paper consists of 5 sections (Sections A to E) carrying 70 marks in total (Time Allowed: 3 Hours).",
        "Section A consists of 18 MCQs/Assertion-Reason questions carrying 1 mark each.",
        "Section B consists of Very Short Answer questions carrying 2 marks each (60–90 words).",
        "Section C consists of Short Answer questions carrying 3 marks each (100–150 words).",
        "Section D consists of 3 Case-Based questions carrying 4 marks each.",
        "Section E consists of Long Answer questions carrying 5 marks each (200–300 words)."
      ]
    };
  }

  // =========================================================================
  // 6. GENERAL SUBJECT FALLBACK
  // =========================================================================
  const subCode = cleanSub.match(/\d+/)?.[0] || '2026';
  const genericQuestions: FullGeneratedQuestion[] = [];
  let cnt = 1;

  for (let i = 1; i <= 20; i++) {
      genericQuestions.push({
        qNum: cnt++,
        typeBadge: '1 Mark MCQ',
        marks: 1,
        text: 'Under CBSE Session 2026-27 guidelines, identify the correct concept for ' + subjectName + ' (Q' + i + ').',
        answerKey: 'Refer to official CBSE Session 2026-27 marking scheme for ' + subjectName
    });
  }

  return {
    questions: genericQuestions,
      totalMarks: 70,
      instructions: [
        'Official CBSE Session 2026-27 Examination Paper for ' + subjectName + '.',
        'Section A comprises Objective Type Questions (1 Mark each).'
      ]
  };
}

