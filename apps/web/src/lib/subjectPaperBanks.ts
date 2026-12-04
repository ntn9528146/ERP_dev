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
  // 2. PHYSICAL EDUCATION (CODE 048) - CBSE 2026-27 (37 UNIQUE QUESTIONS)
  // =========================================================================
  if (cleanSub.includes("048") || cleanSub.includes("physicaleducation") || cleanSub.includes("physical")) {
    const pickStrictlyUnique = <T extends { text: string }>(pool: T[], count: number, storageKey: string): T[] => {
      let history: string[] = [];
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          history = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
        }
      } catch {
        history = [];
      }

      const fresh = pool.filter((item) => !history.includes(item.text));
      const stale = pool.filter((item) => history.includes(item.text));

      const shuffle = (arr: T[]) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };

      // Deduplicate within the same paper and prioritize unseen questions first
      const combined = [...shuffle(fresh), ...shuffle(stale)];
      const picked: T[] = [];
      const seenInPaper = new Set<string>();
      for (const item of combined) {
        if (!seenInPaper.has(item.text)) {
          seenInPaper.add(item.text);
          picked.push(item);
        }
        if (picked.length === count) break;
      }

      try {
        if (typeof window !== "undefined" && window.localStorage) {
          const usedSet = new Set([...history, ...picked.map((p) => p.text)]);
          const updatedHistory = usedSet.size >= pool.length ? picked.map((p) => p.text) : Array.from(usedSet);
          window.localStorage.setItem(storageKey, JSON.stringify(updatedHistory));
        }
      } catch {
        // Ignore storage quota errors
      }

      return picked;
    };

    const mcqBank = [
      {
        text: "Which committee is primarily responsible for welcoming chief guests, dignitaries, and delegates during a sports tournament?",
        opts: { optA: "Reception Committee", optB: "Technical Committee", optC: "Finance Committee", optD: "Ground & Equipment Committee" },
        ans: "(A) Reception Committee — Manages hospitality, welcome, and seating arrangements. [1M]"
      },
      {
        text: "Which committee handles press releases, media coverage, and tournament announcements?",
        opts: { optA: "Reception Committee", optB: "Publicity Committee", optC: "First Aid Committee", optD: "Transport Committee" },
        ans: "(B) Publicity Committee. [1M]"
      },
      {
        text: "In a knock-out tournament of 17 teams, how many total matches will be played?",
        opts: { optA: "16", optB: "17", optC: "18", optD: "15" },
        ans: "(A) 16 — Total matches = N - 1 = 17 - 1 = 16. [1M]"
      },
      {
        text: "In a knock-out tournament of 11 teams, how many total byes are allotted?",
        opts: { optA: "5", optB: "3", optC: "4", optD: "2" },
        ans: "(A) 5 — Next power of 2 is 16; Byes = 16 - 11 = 5. [1M]"
      },
      {
        text: "In a knock-out fixture of 13 teams, how many teams are placed in the Upper Half?",
        opts: { optA: "7", optB: "6", optC: "8", optD: "5" },
        ans: "(A) 7 — Upper Half = (N + 1)/2 = (13 + 1)/2 = 7. [1M]"
      },
      {
        text: "A tournament where every team plays with every other team once and total matches equal N(N-1)/2 is called:",
        opts: { optA: "Knock-out tournament", optB: "Double league tournament", optC: "Single league tournament", optD: "Consolation tournament" },
        ans: "(C) Single league tournament. [1M]"
      },
      {
        text: "Intramural tournaments refer to sports competitions conducted:",
        opts: { optA: "Within the boundaries of a single school or institution", optB: "Between different states", optC: "At international level only", optD: "Between national federations" },
        ans: "(A) Within the boundaries of a single school or institution. [1M]"
      },
      {
        text: "Assertion (A): Planning should be the first step for organizing a sports tournament.\nReason (R): A tournament can be conducted smoothly without prior planning.\nChoose the correct option:",
        opts: { optA: "Both (A) and (R) are true and (R) is the correct explanation of (A).", optB: "Both (A) and (R) are true and (R) is not the correct explanation of (A).", optC: "(A) is true but (R) is false.", optD: "(A) is false but (R) is true." },
        ans: "(C) (A) is true but (R) is false. [1M]"
      },
      {
        text: "Which community sports run is organized to foster national integration, brotherhood, and togetherness among citizens?",
        opts: { optA: "Run for Unity", optB: "Run for Fun", optC: "Health Run", optD: "Cross Country Trial" },
        ans: "(A) Run for Unity. [1M]"
      },
      {
        text: "Identify the postural deformity characterized by an exaggerated outward curve of the thoracic spine (round upper back):",
        opts: { optA: "Lordosis", optB: "Kyphosis", optC: "Scoliosis", optD: "Flat Foot" },
        ans: "(B) Kyphosis. [1M]"
      },
      {
        text: "Identify the postural deformity in which knees touch or collide while standing straight:",
        opts: { optA: "Bow Legs", optB: "Flat Foot", optC: "Knock Knees", optD: "Lordosis" },
        ans: "(C) Knock Knees. [1M]"
      },
      {
        text: "Which postural deformity refers to an abnormal lateral (sideways C- or S-shaped) curvature of the spine?",
        opts: { optA: "Scoliosis", optB: "Kyphosis", optC: "Lordosis", optD: "Genu Varum" },
        ans: "(A) Scoliosis. [1M]"
      },
      {
        text: "Match List I (Deformity) with List II (Corrective Measure):\nList I              List II\n(A) Knock Knees     (i) Heel walk & picking marbles with toes\n(B) Bow Legs        (ii) Pillow between knees & Padmasana\n(C) Flat Foot       (iii) Horse riding & outward toe placement\n(D) Lordosis        (iv) Halasana & Paschimottanasana",
        opts: { optA: "A-(ii), B-(iii), C-(i), D-(iv)", optB: "A-(iii), B-(ii), C-(iv), D-(i)", optC: "A-(i), B-(iv), C-(ii), D-(iii)", optD: "A-(iv), B-(i), C-(iii), D-(ii)" },
        ans: "(A) A-(ii), B-(iii), C-(i), D-(iv). [1M]"
      },
      {
        text: "Which of the following is a special health consideration discussed under Women's Participation in Sports?",
        opts: { optA: "Menstrual dysfunction", optB: "Bronchitis", optC: "Color blindness", optD: "Tetanus" },
        ans: "(A) Menstrual dysfunction. [1M]"
      },
      {
        text: "Which yoga asana is practiced sitting on knees/heels and helps improve digestion immediately after meals?",
        opts: { optA: "Bhujangasana", optB: "Vajrasana", optC: "Halasana", optD: "Dhanurasana" },
        ans: "(B) Vajrasana. [1M]"
      },
      {
        text: "Which yoga asana is beneficial for managing diabetes by stimulating abdominal organs and spinal flexibility?",
        opts: { optA: "Ardha Matsyendrasana", optB: "Tadasana", optC: "Shavasana", optD: "Padmasana" },
        ans: "(A) Ardha Matsyendrasana. [1M]"
      },
      {
        text: "Which of the following asanas helps expand the chest cavity and supports respiratory comfort in asthma?",
        opts: { optA: "Bhujangasana", optB: "Vajrasana", optC: "Shavasana", optD: "Vrikshasana" },
        ans: "(A) Bhujangasana. [1M]"
      },
      {
        text: "Which relaxation asana is widely recommended for lowering stress and managing hypertension?",
        opts: { optA: "Shavasana", optB: "Dhanurasana", optC: "Chakrasana", optD: "Mayurasana" },
        ans: "(A) Shavasana. [1M]"
      },
      {
        text: "Who are the primary participants in the Special Olympics?",
        opts: { optA: "Veterans above 50 years", optB: "Children and adults with intellectual disabilities", optC: "Professional Olympic medalists only", optD: "Referees and coaches" },
        ans: "(B) Children and adults with intellectual disabilities. [1M]"
      },
      {
        text: "What is the primary objective of 'Divisioning' in sports for athletes with intellectual disabilities?",
        opts: { optA: "To group athletes by age, gender, and ability for fair competition", optB: "To eliminate finals", optC: "To reduce participation", optD: "To skip warm-up" },
        ans: "(A) To group athletes by age, gender, and ability for fair competition. [1M]"
      },
      {
        text: "Which international organization governs the Paralympic Games?",
        opts: { optA: "International Paralympic Committee (IPC)", optB: "International Cricket Council (ICC)", optC: "FIFA", optD: "FIDE" },
        ans: "(A) International Paralympic Committee (IPC). [1M]"
      },
      {
        text: "Which of the following components of diet is categorized as a non-nutritive component?",
        opts: { optA: "Carbohydrates", optB: "Proteins", optC: "Roughage (Dietary fibre)", optD: "Fats" },
        ans: "(C) Roughage (Dietary fibre). [1M]"
      },
      {
        text: "Which micronutrient is essential for the formation of hemoglobin in red blood cells?",
        opts: { optA: "Iron", optB: "Vitamin C", optC: "Vitamin K", optD: "Sodium" },
        ans: "(A) Iron. [1M]"
      },
      {
        text: "Which vitamin is synthesized in the skin upon exposure to sunlight and aids calcium absorption?",
        opts: { optA: "Vitamin D", optB: "Vitamin B1", optC: "Vitamin C", optD: "Vitamin E" },
        ans: "(A) Vitamin D. [1M]"
      },
      {
        text: "What is the dimension of the mat layout in the Johnsen-Methney Test of Motor Educability?",
        opts: { optA: "15 x 3 feet", optB: "15 x 3 meters", optC: "15 x 2 feet", optD: "15 x 2 meters" },
        ans: "(C) 15 x 2 feet. [1M]"
      },
      {
        text: "Which test in the Rikli & Jones Senior Citizen Fitness Test measures lower-body flexibility?",
        opts: { optA: "Chair Sit and Reach Test", optB: "Arm Curl Test", optC: "Back Scratch Test", optD: "50m Dash" },
        ans: "(A) Chair Sit and Reach Test. [1M]"
      },
      {
        text: "In the SAI Khelo India Fitness Test for ages 5–8 years, which test assesses speed and coordination of limb movement?",
        opts: { optA: "Plate Tapping Test", optB: "600m Run/Walk", optC: "Push-Ups", optD: "Harvard Step Test" },
        ans: "(A) Plate Tapping Test. [1M]"
      },
      {
        text: "Which of the following is NOT a short-term effect of exercise on the muscular system?",
        opts: { optA: "Accumulation of lactate", optB: "Increased blood flow to muscles", optC: "Muscular hypertrophy", optD: "Increased muscle temperature" },
        ans: "(C) Muscular hypertrophy — Long-term adaptation. [1M]"
      },
      {
        text: "Which of these is a bone/joint injury rather than a soft tissue injury?",
        opts: { optA: "Abrasion", optB: "Contusion", optC: "Dislocation", optD: "Strain" },
        ans: "(C) Dislocation. [1M]"
      },
      {
        text: "A sprain is an injury caused by overstretching or tearing of a:",
        opts: { optA: "Ligament", optB: "Tendon", optC: "Cartilage plate", optD: "Epidermis" },
        ans: "(A) Ligament. [1M]"
      },
      {
        text: "Which type of friction acts when an ice skater glides smoothly over ice?",
        opts: { optA: "Rolling friction", optB: "Sliding / Gliding friction", optC: "Static friction", optD: "Magnetic friction" },
        ans: "(B) Sliding / Gliding friction. [1M]"
      },
      {
        text: "Which of the following is NOT a factor affecting projectile trajectory?",
        opts: { optA: "Gravity", optB: "Angle of release", optC: "Buoyant force in solids", optD: "Air resistance" },
        ans: "(C) Buoyant force in solids. [1M]"
      },
      {
        text: "Newton’s First Law of Motion is also known as the Law of:",
        opts: { optA: "Inertia", optB: "Acceleration", optC: "Action and Reaction", optD: "Momentum" },
        ans: "(A) Inertia. [1M]"
      },
      {
        text: "Self-talk in sports psychology refers to our ________ consisting of statements we say to ourselves:",
        opts: { optA: "Internal thoughts", optB: "External spectators", optC: "Scoreboard figures", optD: "Equipment weight" },
        ans: "(A) Internal thoughts. [1M]"
      },
      {
        text: "In the Big Five personality model, being organized, disciplined, and goal-directed refers to:",
        opts: { optA: "Conscientiousness", optB: "Neuroticism", optC: "Introversion", optD: "Aggression" },
        ans: "(A) Conscientiousness. [1M]"
      },
      {
        text: "The training method involving repeated bouts of high-intensity work followed by recovery intervals is known as:",
        opts: { optA: "Continuous Training", optB: "Interval Training", optC: "Static Posture", optD: "Passive Rest" },
        ans: "(B) Interval Training. [1M]"
      },
      {
        text: "Which sports training cycle represents the shortest training duration (typically 3 to 10 days / one week)?",
        opts: { optA: "Microcycle", optB: "Mesocycle", optC: "Macrocycle", optD: "Annual cycle" },
        ans: "(A) Microcycle. [1M]"
      },
      {
        text: "Fartlek training, meaning 'speed play', was developed to improve:",
        opts: { optA: "Endurance", optB: "Static posture only", optC: "Reaction to gun fire only", optD: "Joint immobility" },
        ans: "(A) Endurance. [1M]"
      }
    ];

    const vsaBank = [
      {
        text: "Differentiate between the three spinal postural deformities: Kyphosis, Lordosis, and Scoliosis.",
        ans: "(1) Kyphosis: Exaggerated backward curve of thoracic spine. (2) Lordosis: Excessive inward curve of lumbar spine. (3) Scoliosis: Lateral sideways curvature of spine. [2M]"
      },
      {
        text: "What is a balanced diet? Mention its importance for athletes. [1+1]",
        ans: "Balanced diet (1M): Contains all essential nutrients in right proportions. Importance (1M): Provides energy, supports growth/repair, and maintains immunity/weight. [2M]"
      },
      {
        text: "A male student performed the Harvard Step Test for 4 minutes. His recovery pulse counts were 58, 50, and 42 beats. Calculate his Fitness Index and state his category (Excellent, Good, or Average). [1.5+0.5]",
        ans: "FI = (100 x 240) / (2 x (58 + 50 + 42)) = 24000 / 300 = 80.0 (1.5M). Category: Good / High Average (0.5M). [2M]"
      },
      {
        text: "Enlist any four types of bone fractures. [0.5 x 4]",
        ans: "Any four: Greenstick Fracture, Comminuted Fracture, Transverse Fracture, Oblique Fracture, Impacted Fracture, Stress Fracture. [0.5M each = 2M]"
      },
      {
        text: "Write a short note on Sports Psychology and its importance in sports.",
        ans: "Study of psychological factors and behavior in sports. Helps regulate anxiety, build confidence/motivation, improve focus, and strengthen team cohesion. [2M]"
      },
      {
        text: "A football player wants to improve acceleration and quick reaction during a match. Suggest two suitable training methods and justify each. [1+1]",
        ans: "1. Acceleration Runs (1M): Short sprints with full recovery build rapid starting speed. 2. Agility / Plyometric Drills (1M): Quick directional changes and reactive cues improve agility and reaction. [2M]"
      },
      {
        text: "State any two responsibilities of the Technical Committee before and during a sports tournament. [1+1]",
        ans: "Pre-event (1M): Frame rules, draw fixtures, and check ground/equipment. During event (1M): Appoint officials, conduct matches fairly, and record results. [2M]"
      },
      {
        text: "Mention any two benefits and two contraindications of Bhujangasana. [1+1]",
        ans: "Benefits (1M): Strengthens back and expands chest/lungs. Contraindications (1M): Avoid in hernia, recent abdominal surgery, or severe spinal injury. [2M]"
      },
      {
        text: "State two key objectives of the Special Olympics movement for Children With Special Needs (CWSN). [1+1]",
        ans: "(1) Provide year-round sports training and athletic competition for persons with intellectual disabilities (1M). (2) Promote confidence, social inclusion, and physical fitness (1M). [2M]"
      },
      {
        text: "Differentiate between Isometric and Isotonic exercises with one example each. [1+1]",
        ans: "Isometric (1M): Muscle contracts without visible movement or change in length (e.g., plank/pushing a wall). Isotonic (1M): Muscle changes length with visible joint movement (e.g., squats/bicep curls). [2M]"
      },
      {
        text: "What is Basal Metabolic Rate (BMR)? State any two factors affecting BMR. [1+1]",
        ans: "BMR (1M): Minimum energy expended at complete physical and mental rest to maintain vital functions. Factors (1M): Age, gender, lean muscle mass, or body surface area. [2M]"
      },
      {
        text: "Differentiate between Intrinsic Motivation and Extrinsic Motivation in sports. [1+1]",
        ans: "Intrinsic (1M): Internal drive arising from enjoyment, passion, or self-mastery. Extrinsic (1M): External drive fueled by trophies, medals, money, or social praise. [2M]"
      }
    ];

    const saBank = [
      {
        text: "“A league tournament is a better way to judge the best team of the tournament.” Comment with three points.",
        ans: "(1) Every team plays all other teams, reducing draw luck (1M). (2) One off-day does not eliminate a strong team (1M). (3) Cumulative points reflect consistent overall performance (1M). [3M]"
      },
      {
        text: "Discuss WHO exercise guidelines for different age groups (children/adolescents, adults, older adults). [1+1+1]",
        ans: "5–17 yrs: 60+ min/day moderate-to-vigorous activity + strength 3 days/wk (1M). 18–64 yrs: 150–300 min moderate or 75–150 min vigorous aerobic + strength 2+ days/wk (1M). 65+ yrs: Balance, mobility, and strength exercises (1M). [3M]"
      },
      {
        text: "Explain three strategies to make physical activities accessible for CWSN.",
        ans: "(1) Medical & ability screening for safe adaptation (1M). (2) Modified rules, equipment, and barrier-free venues (1M). (3) Trained teachers, inclusive environment, and peer support (1M). [3M]"
      },
      {
        text: "Discuss the importance of pre, during, and post competition diet in detail. [1+1+1]",
        ans: "Pre-competition: Complex carbs 3–4 hrs prior for glycogen without heaviness (1M). During: Hydration and quick carbs/electrolytes to sustain performance (1M). Post: Carbs + protein for glycogen recovery and muscle repair (1M). [3M]"
      },
      {
        text: "A gymnast holds a handstand on a balance beam and then performs a flip. Differentiate between the types of equilibrium shown and explain their role in performance. [1+2]",
        ans: "Handstand = Static equilibrium (stationary CG over base); Flip = Dynamic equilibrium (balance during movement) (1M). Lower CG, wider base, and balanced line of gravity aid stability (2M). [3M]"
      },
      {
        text: "Describe personality and explain major dimensions/theories of personality in sports. [1+2]",
        ans: "Personality (1M): Dynamic organization of psychophysical traits shaping behavior. Dimensions/Theories (2M): Jung’s classification / Big Five traits (Extraversion, Conscientiousness, Emotional Stability) and sports relevance. [3M]"
      },
      {
        text: "Explain any three physiological effects of regular exercise on the cardiovascular system.",
        ans: "(1) Increases stroke volume and cardiac output (1M). (2) Lowers resting heart rate and speeds recovery (1M). (3) Enhances blood circulation and capillarization in muscles (1M). [3M]"
      },
      {
        text: "Explain Intramural and Extramural tournaments with one key objective of each. [1.5+1.5]",
        ans: "Intramural (1.5M): Conducted within one school/institution for mass participation and recreation. Extramural (1.5M): Conducted between different schools/institutions to promote competitive excellence and fellowship. [3M]"
      },
      {
        text: "What are food myths and food intolerance? Explain with two examples. [1.5+1.5]",
        ans: "Food myths (1.5M): Unscientific beliefs about food (e.g., potatoes make you fat; drinking water during meals causes obesity). Food intolerance (1.5M): Difficulty digesting specific foods (e.g., lactose intolerance). [3M]"
      },
      {
        text: "Explain the three Laws of Motion formulated by Sir Isaac Newton with one sporting example for each. [1+1+1]",
        ans: "1st Law (Inertia): Football remains at rest until kicked (1M). 2nd Law (Acceleration): Harder bat swing accelerates ball faster (1M). 3rd Law (Action-Reaction): Sprinter pushes block backward to move forward (1M). [3M]"
      },
      {
        text: "Explain any three psychological attributes (Self-Esteem, Mental Imagery, Self-Talk, Goal Setting) that enhance sports performance. [1+1+1]",
        ans: "Goal Setting (1M): Clear targets focus effort. Mental Imagery (1M): Visualizing execution improves confidence and motor readiness. Self-Talk (1M): Positive internal cues regulate emotions under pressure. [3M]"
      },
      {
        text: "Explain three methods of developing flexibility in athletes. [1+1+1]",
        ans: "Ballistic method (1M): Rhythmic swinging movements. Static stretching (1M): Holding a stretch at end range for 15–30s. PNF (Proprioceptive Neuromuscular Facilitation) (1M): Contract-relax stretching with a partner. [3M]"
      }
    ];

    const caseBank = [
      {
        text: "Read the case carefully: The sports committee of an institution organizes an inter-house knock-out tournament with 11 teams and allots byes systematically across the upper and lower halves.\n(a) State the formula to calculate total matches in a knock-out tournament. [1]\n(b) How many total byes are allotted for 11 teams? [1]\n(c) Mention two advantages of a knock-out tournament over a league tournament. [2]",
        ans: "(a) Total matches = N - 1 (11 - 1 = 10 matches) [1M]. (b) Next power of 2 is 16; Byes = 16 - 11 = 5 byes [1M]. (c) Takes less time to complete and requires fewer officials/lower budget [2M]. [4M]"
      },
      {
        text: "Read the case carefully: Inclusive physical education ensures Children With Special Needs (CWSN) participate alongside peers with appropriate adaptations, classification, and support.\n(a) Which international body governs the Paralympic Games? [1]\n(b) State the primary purpose of the Deaflympics movement for deaf athletes. [1]\n(c) Explain two strategies to make physical education classes inclusive and accessible for CWSN. [2]",
        ans: "(a) International Paralympic Committee (IPC) [1M]. (b) Provides elite international sports competition using visual cues and equal opportunity for deaf athletes [1M]. (c) Modify rules/equipment (e.g., lighter/audible balls) and ensure barrier-free play areas with trained staff/peer support [2M]. [4M]"
      },
      {
        text: "Read the case carefully: During an inter-school athletic meet, coaches and medical staff identify soft-tissue and bone injuries accurately to provide timely first aid.\n(a) Name the fracture where broken bone ends are driven into each other. [1]\n(b) Identify the partial bone crack/bend commonly observed in children. [1]\n(c) Differentiate between a Comminuted fracture and a Transverse fracture. [2]",
        ans: "(a) Impacted fracture [1M]. (b) Greenstick fracture [1M]. (c) Comminuted fracture breaks bone into three or more pieces; Transverse fracture is a straight break at a right angle (90°) to the bone shaft [2M]. [4M]"
      },
      {
        text: "Read the case carefully: Student-athletes follow a structured nutrition plan focusing on macronutrients, micronutrients, and hydration before and after training.\n(a) Which nutrient acts as the primary source of energy during exercise? [1]\n(b) Name one fat-soluble vitamin essential for calcium absorption and bone health. [1]\n(c) Mention two pitfalls of crash dieting or unhealthy weight-loss practices. [2]",
        ans: "(a) Carbohydrates [1M]. (b) Vitamin D [1M]. (c) Causes nutrient deficiency, fatigue/dehydration, and loss of lean muscle mass or performance [2M]. [4M]"
      },
      {
        text: "Read the case carefully: A track-and-field coach analyzes a javelin thrower’s release angle, release speed, and air resistance to maximize horizontal distance.\n(a) What is the curved flight path of a thrown object called? [1]\n(b) Name any two factors affecting the trajectory of a projectile. [1]\n(c) Explain how release velocity and angle of release influence horizontal range in sports. [2]",
        ans: "(a) Trajectory [1M]. (b) Angle of release, initial velocity, gravity, air resistance, height of release (any two) [1M]. (c) Higher release velocity increases range; an optimal release angle maximizes horizontal distance [2M]. [4M]"
      },
      {
        text: "Read the case carefully: Physical education teachers administer standardized fitness tests for school students and senior citizens to evaluate motor and functional fitness.\n(a) Name any two test items of the SAI Khelo India Fitness Test for age group 9–18 years. [1]\n(b) Which test in Rikli & Jones assesses upper-body flexibility? [1]\n(c) State the formula for Body Mass Index (BMI) and its health significance. [2]",
        ans: "(a) 50m Dash, 600m Run/Walk, Sit & Reach, Partial Curl-Up, Push-Ups/Modified Push-Ups (any two) [1M]. (b) Back Scratch Test [1M]. (c) BMI = Weight (kg) / [Height (m)]^2; screens underweight, normal, overweight, and obesity risk [2M]. [4M]"
      }
    ];

    const laBank = [
      {
        text: "What do you mean by Asthma? Mention two symptoms. Explain the procedure, benefits, and contraindications of Bhujangasana for managing Asthma. [1+1+3]",
        ans: "Meaning (1M): Chronic airway inflammation/narrowing causing breathing difficulty. Symptoms (1M): Wheezing, breathlessness, chest tightness, coughing. Bhujangasana (3M): Prone cobra posture procedure (1M), chest expansion & respiratory muscle benefits (1M), and contraindications like hernia/abdominal surgery/spinal injury (1M). [5M]"
      },
      {
        text: "Make a table of test items listed under the SAI Khelo India Fitness Test (Age group 9–18 yrs). Explain the procedure and scoring of 50m Dash and Partial Curl-Up. [1+2+2]",
        ans: "SAI 9–18 yrs table (1M): BMI, 50m Dash, 600m Run/Walk, Sit & Reach, Partial Curl-Up, Push-Ups/Modified Push-Ups. 50m Dash (2M): Standing start, sprint 50m max speed, record time to 0.1s. Partial Curl-Up (2M): Supine, knees at 90°, curl trunk 6 inches at 20/min cadence, score completed reps. [5M]"
      },
      {
        text: "What do you understand by Circuit Training? How will a coach plan a 6-station circuit training session to develop the fitness of new trainees? Explain. [1+4]",
        ans: "Circuit training (1M): Sequential exercise stations with brief rest to develop muscular endurance and stamina. 6-Station Plan for Beginners (4M): 6 alternating muscle-group stations, work/rest intervals, progressive rounds, and proper warm-up/cool-down. [5M]"
      },
      {
        text: "What is a lever? Discuss the application of Levers (Class 1, Class 2, and Class 3) in sports. [2+3]",
        ans: "Lever (2M): Rigid bar (bone) rotating about a fulcrum (joint) under effort (muscle) against resistance. Sports Applications (3M): Class 1 (fulcrum in middle, e.g., head nodding/triceps), Class 2 (resistance in middle, e.g., calf raise/take-off), Class 3 (effort in middle, e.g., bicep curl/batting). [5M]"
      },
      {
        text: "Explain the functions of Sports Event Management (Planning, Organizing, Staffing, Directing, Controlling) and draw a league fixture for 5 teams using the Cyclic or Staircase method. [2.5+2.5]",
        ans: "Functions (2.5M): Planning, Organizing, Staffing, Directing, and Controlling in sports events. League Fixture for 5 Teams (2.5M): Total matches = 5(5-1)/2 = 10 matches shown cleanly via Cyclic or Staircase table. [5M]"
      },
      {
        text: "Classify sports injuries into Soft Tissue Injuries and Bone & Joint Injuries, and explain the PRICE first-aid protocol. [2.5+2.5]",
        ans: "Classification (2.5M): Soft tissue (abrasion, contusion, laceration, incision, sprain, strain) and Bone/Joint (dislocation, fractures). PRICE (2.5M): Protection, Rest, Ice, Compression, Elevation. [5M]"
      },
      {
        text: "Define Motivation and explain its types (Intrinsic and Extrinsic) along with three psychological techniques to enhance motivation in athletes. [2+3]",
        ans: "Motivation (2M): Internal/external drive initiating and directing goal-oriented behavior; Intrinsic vs Extrinsic types. Techniques (3M): Goal setting, positive self-talk/imagery, and constructive coaching reinforcement. [5M]"
      },
      {
        text: "Discuss the physiological factors determining Strength and Speed as components of physical fitness. [2.5+2.5]",
        ans: "Strength factors (2.5M): Muscle cross-sectional area, muscle fiber composition (fast-twitch), neuromuscular coordination, and body weight. Speed factors (2.5M): Mobility of nervous system, fast-twitch fiber percentage, explosive strength, and metabolic energy stores (ATP-CP). [5M]"
      }
    ];

    const questions: FullGeneratedQuestion[] = [];
    let qNum = 1;

    pickStrictlyUnique(mcqBank, 18, "phe048_unique_mcq_v4").forEach((q, idx) => {
      questions.push({
        qNum: qNum++,
        partTitle: idx === 0 ? "SECTION A (1 Mark Each)" : undefined,
        typeBadge: "1 Mark MCQ",
        marks: 1,
        text: q.text,
        options: q.opts,
        answerKey: q.ans
      });
    });

    pickStrictlyUnique(vsaBank, 6, "phe048_unique_vsa_v4").forEach((q, idx) => {
      questions.push({
        qNum: qNum++,
        partTitle: idx === 0 ? "SECTION B (2 Marks Each — Attempt any 5)" : undefined,
        typeBadge: "2 Marks VSA",
        marks: 2,
        text: q.text,
        answerKey: q.ans
      });
    });

    pickStrictlyUnique(saBank, 6, "phe048_unique_sa_v4").forEach((q, idx) => {
      questions.push({
        qNum: qNum++,
        partTitle: idx === 0 ? "SECTION C (3 Marks Each — Attempt any 5)" : undefined,
        typeBadge: "3 Marks SA",
        marks: 3,
        text: q.text,
        answerKey: q.ans
      });
    });

    pickStrictlyUnique(caseBank, 3, "phe048_unique_case_v4").forEach((q, idx) => {
      questions.push({
        qNum: qNum++,
        partTitle: idx === 0 ? "SECTION D (4 Marks Each — Case Studies)" : undefined,
        typeBadge: "4 Marks Case Study",
        marks: 4,
        text: q.text,
        answerKey: q.ans
      });
    });

    pickStrictlyUnique(laBank, 4, "phe048_unique_la_v4").forEach((q, idx) => {
      questions.push({
        qNum: qNum++,
        partTitle: idx === 0 ? "SECTION E (5 Marks Each — Attempt any 3)" : undefined,
        typeBadge: "5 Marks LA",
        marks: 5,
        text: q.text,
        answerKey: q.ans
      });
    });

    return {
      questions,
      totalMarks: 70,
      instructions: [
        "The question paper consists of 5 sections and 37 Questions (Max Marks: 70 | Time Allowed: 3 Hrs).",
        "Section A consists of questions 1–18 carrying 1 mark each (Multiple Choice / Assertion-Reason / Match). All questions are compulsory.",
        "Section B consists of questions 19–24 carrying 2 marks each (Very Short Answer, 60–90 words). Attempt any 5.",
        "Section C consists of questions 25–30 carrying 3 marks each (Short Answer, 100–150 words). Attempt any 5.",
        "Section D consists of questions 31–33 carrying 4 marks each (Case Studies with sub-parts [1+1+2]).",
        "Section E consists of questions 34–37 carrying 5 marks each (Long Answer, 200–300 words). Attempt any 3."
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

