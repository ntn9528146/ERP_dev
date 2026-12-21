import type { FullGeneratedQuestion } from "./subjectPaperBanks";

type SlotItem = {
  text: string;
  options?: { optA: string; optB: string; optC: string; optD: string };
  answerKey: string;
};

// EXCLUSIVE SECTION A BUCKETS (Q1-Q14): Each slot has its own isolated topic so no two slots can ever overlap
const SEC_A_SLOTS: SlotItem[][] = [
  // Q1: Unit 1 - Knockout Formula (ONLY knockout calculation in entire Section A)
  [
    {
      text: "In a knock-out tournament of 13 teams, how many total byes are allotted?",
      options: { optA: "(A) 3", optB: "(B) 5", optC: "(C) 4", optD: "(D) 2" },
      answerKey: "(A) 3 (Next power of two is 16; 16 - 13 = 3 byes)",
    },
    {
      text: "In a knock-out fixture of 15 teams, how many total matches are played?",
      options: { optA: "(A) 14", optB: "(B) 15", optC: "(C) 8", optD: "(D) 7" },
      answerKey: "(A) 14 (Total matches = N - 1 = 15 - 1 = 14)",
    },
  ],
  // Q2: Unit 1 - League / Community Run
  [
    {
      text: "In a single league tournament of 8 teams, how many total matches will be played?",
      options: { optA: "(A) 28", optB: "(B) 56", optC: "(C) 16", optD: "(D) 7" },
      answerKey: "(A) 28 (N(N-1)/2 = 8×7/2 = 28)",
    },
    {
      text: "Which community sports run is organized to foster national integration and brotherhood among citizens?",
      options: { optA: "(A) Run for Unity", optB: "(B) Run for Fun", optC: "(C) Health Run", optD: "(D) Cross Country Trial" },
      answerKey: "(A) Run for Unity",
    },
  ],
  // Q3: Unit 1 - Committees (ONLY committee question in entire paper)
  [
    {
      text: "Which committee is responsible for arranging accommodation, transport, and reception of teams in a sports tournament?",
      options: { optA: "(A) Boarding & Lodging Committee", optB: "(B) Publicity Committee", optC: "(C) Protest Committee", optD: "(D) Finance Committee" },
      answerKey: "(A) Boarding & Lodging Committee",
    },
    {
      text: "Which committee handles press releases, media coverage, and tournament announcements?",
      options: { optA: "(A) Publicity Committee", optB: "(B) Reception Committee", optC: "(C) First Aid Committee", optD: "(D) Transport Committee" },
      answerKey: "(A) Publicity Committee",
    },
  ],
  // Q4: Unit 2 - Spinal Postural Deformity (Upper/Lower back only; Knock knees is in Sec B, Match has all 4)
  [
    {
      text: "Which spinal deformity is characterized by an exaggerated backward rounding of the upper back?",
      options: { optA: "(A) Kyphosis", optB: "(B) Lordosis", optC: "(C) Scoliosis", optD: "(D) Flat Foot" },
      answerKey: "(A) Kyphosis",
    },
    {
      text: "Which postural deformity causes an excessive inward curvature of the lumbar (lower back) region?",
      options: { optA: "(A) Lordosis", optB: "(B) Kyphosis", optC: "(C) Scoliosis", optD: "(D) Genu Varum" },
      answerKey: "(A) Lordosis",
    },
  ],
  // Q5: Unit 3 - Yoga for Diabetes (Asthma/Obesity are in Sec E, Hypertension is in Sec B)
  [
    {
      text: "Which sitting spinal-twist yoga asana stimulates abdominal organs and helps manage diabetes?",
      options: { optA: "(A) Ardha Matsyendrasana", optB: "(B) Tadasana", optC: "(C) Shavasana", optD: "(D) Vrikshasana" },
      answerKey: "(A) Ardha Matsyendrasana",
    },
    {
      text: "Which yogic kriya or asana helps relieve constipation and tones digestive organs?",
      options: { optA: "(A) Pawanmuktasana", optB: "(B) Chakrasana", optC: "(C) Mayurasana", optD: "(D) Garudasana" },
      answerKey: "(A) Pawanmuktasana",
    },
  ],
  // Q6: Unit 4 - Special Olympics / Divisioning (CWSN strategies are in Sec C)
  [
    {
      text: "What is the primary objective of 'Divisioning' in sports for athletes with intellectual disabilities?",
      options: { optA: "(A) To group athletes by age, gender, and ability for fair competition", optB: "(B) To eliminate finals", optC: "(C) To reduce participation", optD: "(D) To skip warm-up" },
      answerKey: "(A) To group athletes by age, gender, and ability for fair competition",
    },
    {
      text: "Who founded the Special Olympics movement in 1968 for individuals with intellectual disabilities?",
      options: { optA: "(A) Eunice Kennedy Shriver", optB: "(B) Sir Ludwig Guttmann", optC: "(C) Baron Pierre de Coubertin", optD: "(D) Dr. Thomas Delorme" },
      answerKey: "(A) Eunice Kennedy Shriver",
    },
  ],
  // Q7: Unit 5 - Micronutrients & Energy
  [
    {
      text: "Which micronutrient is essential for the formation of hemoglobin in red blood cells?",
      options: { optA: "(A) Iron", optB: "(B) Vitamin C", optC: "(C) Vitamin K", optD: "(D) Sodium" },
      answerKey: "(A) Iron",
    },
    {
      text: "Which vitamin is synthesized in the skin upon exposure to sunlight and aids calcium absorption?",
      options: { optA: "(A) Vitamin D", optB: "(B) Vitamin B1", optC: "(C) Vitamin C", optD: "(D) Vitamin E" },
      answerKey: "(A) Vitamin D",
    },
  ],
  // Q8: Unit 5 - Non-Nutritive Component / BMI
  [
    {
      text: "Which of the following components of diet is categorized as a non-nutritive component?",
      options: { optA: "(A) Roughage (Dietary fibre)", optB: "(B) Carbohydrates", optC: "(C) Proteins", optD: "(D) Fats" },
      answerKey: "(A) Roughage (Dietary fibre)",
    },
    {
      text: "A Body Mass Index (BMI) of 27.5 kg/m² falls under which WHO weight category?",
      options: { optA: "(A) Overweight (Pre-obese)", optB: "(B) Normal weight", optC: "(C) Underweight", optD: "(D) Obesity Class II" },
      answerKey: "(A) Overweight (Pre-obese)",
    },
  ],
  // Q9: Unit 6 - Senior Citizen Rikli & Jones (Khelo India is in Sec E, Harvard Step is in Sec D)
  [
    {
      text: "Which test in the Rikli & Jones Senior Citizen Fitness Test measures upper-body flexibility?",
      options: { optA: "(A) Back Scratch Test", optB: "(B) Chair Sit and Reach Test", optC: "(C) Arm Curl Test", optD: "(D) 8-Foot Up and Go Test" },
      answerKey: "(A) Back Scratch Test",
    },
    {
      text: "Which test in the Rikli & Jones Senior Citizen Fitness Test assesses lower-body strength?",
      options: { optA: "(A) Chair Stand Test", optB: "(B) Back Scratch Test", optC: "(C) Six-Minute Walk Test", optD: "(D) Plate Tapping Test" },
      answerKey: "(A) Chair Stand Test",
    },
  ],
  // Q10: Unit 7 - Muscular System Effect (Second Wind is in Sec B)
  [
    {
      text: "Increase in the size of muscle fibres due to regular resistance training is termed as:",
      options: { optA: "(A) Muscular Hypertrophy", optB: "(B) Muscular Atrophy", optC: "(C) Oxygen Debt", optD: "(D) Lactic Acid Threshold" },
      answerKey: "(A) Muscular Hypertrophy",
    },
    {
      text: "Which of the following is NOT a short-term effect of exercise on the muscular system?",
      options: { optA: "(A) Permanent muscular hypertrophy", optB: "(B) Increased blood flow to muscles", optC: "(C) Accumulation of lactate", optD: "(D) Increased muscle temperature" },
      answerKey: "(A) Permanent muscular hypertrophy",
    },
  ],
  // Q11: Unit 7 - Joint / Bone Injury (Soft tissue PRICE is in Sec B)
  [
    {
      text: "Which type of joint injury occurs when the ends of two connected bones are forced out of their normal position?",
      options: { optA: "(A) Dislocation", optB: "(B) Sprain", optC: "(C) Strain", optD: "(D) Contusion" },
      answerKey: "(A) Dislocation",
    },
    {
      text: "A fracture in which a young, soft bone bends and cracks without breaking completely is called:",
      options: { optA: "(A) Greenstick Fracture", optB: "(B) Comminuted Fracture", optC: "(C) Transverse Fracture", optD: "(D) Impacted Fracture" },
      answerKey: "(A) Greenstick Fracture",
    },
  ],
  // Q12: Unit 8 - Levers (Newton's Laws are in Sec E, Equilibrium is in Sec C)
  [
    {
      text: "Which class of lever has the Load/Resistance located between the Fulcrum and the Effort (e.g., rising on toes)?",
      options: { optA: "(A) Class 2 Lever", optB: "(B) Class 1 Lever", optC: "(C) Class 3 Lever", optD: "(D) Compound Pulley" },
      answerKey: "(A) Class 2 Lever",
    },
    {
      text: "Which class of lever is most common in human limb movements where Effort lies between Fulcrum and Load (e.g., biceps curl)?",
      options: { optA: "(A) Class 3 Lever", optB: "(B) Class 1 Lever", optC: "(C) Class 2 Lever", optD: "(D) Fixed Pulley" },
      answerKey: "(A) Class 3 Lever",
    },
  ],
  // Q13: Unit 8 - Friction / Projectile
  [
    {
      text: "Which type of friction acts when an ice skater glides smoothly over ice?",
      options: { optA: "(A) Sliding / Gliding friction", optB: "(B) Rolling friction", optC: "(C) Static friction", optD: "(D) Magnetic friction" },
      answerKey: "(A) Sliding / Gliding friction",
    },
    {
      text: "Which of the following is NOT a factor affecting projectile trajectory in sports?",
      options: { optA: "(A) Buoyant force in solids", optB: "(B) Gravity", optC: "(C) Angle of release", optD: "(D) Air resistance" },
      answerKey: "(A) Buoyant force in solids",
    },
  ],
  // Q14: Unit 9 - Aggression / Motivation (Personality is in Sec C)
  [
    {
      text: "Which type of aggression involves using legitimate forceful tactics within rules solely to achieve a sporting goal without anger?",
      options: { optA: "(A) Instrumental Aggression", optB: "(B) Hostile Aggression", optC: "(C) Passive Withdrawal", optD: "(D) Burnout" },
      answerKey: "(A) Instrumental Aggression",
    },
    {
      text: "Internal drive arising from personal satisfaction, enjoyment, and self-improvement in sport is known as:",
      options: { optA: "(A) Intrinsic Motivation", optB: "(B) Extrinsic Motivation", optC: "(C) Social Loafing", optD: "(D) Trait Anxiety" },
      answerKey: "(A) Intrinsic Motivation",
    },
  ],
];

// Q15 & Q16: Mandatory Assertion-Reason Slots
const SEC_A_AR: SlotItem[] = [
  {
    text: "Assertion (A): Proper planning is the first essential step before organizing a sports tournament.\nReason (R): Planning prevents last-minute confusion, optimizes resources, and ensures smooth execution.\nChoose the correct option:",
    options: {
      optA: "(A) Both (A) and (R) are true and (R) is the correct explanation of (A).",
      optB: "(B) Both (A) and (R) are true and (R) is not the correct explanation of (A).",
      optC: "(C) (A) is true but (R) is false.",
      optD: "(D) (A) is false but (R) is true.",
    },
    answerKey: "(A) Both (A) and (R) are true and (R) is the correct explanation of (A).",
  },
  {
    text: "Assertion (A): Complex carbohydrates are preferred in an athlete's pre-competition meal 3–4 hours before an event.\nReason (R): They release glucose steadily and replenish muscle glycogen without causing sudden insulin spikes.\nChoose the correct option:",
    options: {
      optA: "(A) Both (A) and (R) are true and (R) is the correct explanation of (A).",
      optB: "(B) Both (A) and (R) are true and (R) is not the correct explanation of (A).",
      optC: "(C) (A) is true but (R) is false.",
      optD: "(D) (A) is false but (R) is true.",
    },
    answerKey: "(A) Both (A) and (R) are true and (R) is the correct explanation of (A).",
  },
];

// Q17 & Q18: Mandatory Match List-I with List-II Slots
const SEC_A_MATCH: SlotItem[] = [
  {
    text: "Match List-I (Postural Deformity) with List-II (Corrective Measure):\nList-I: (A) Knock Knees (B) Bow Legs (C) Flat Foot (D) Lordosis\nList-II: (i) Heel walk & picking marbles with toes (ii) Pillow between knees & Padmasana (iii) Horse riding & outward toe placement (iv) Halasana & Paschimottanasana",
    options: {
      optA: "(A) A-(ii), B-(iii), C-(i), D-(iv)",
      optB: "(B) A-(iii), B-(ii), C-(iv), D-(i)",
      optC: "(C) A-(i), B-(iv), C-(ii), D-(iii)",
      optD: "(D) A-(iv), B-(i), C-(iii), D-(ii)",
    },
    answerKey: "(A) A-(ii), B-(iii), C-(i), D-(iv)",
  },
  {
    text: "Match List-I (Fitness Test) with List-II (Component Measured):\nList-I: (A) Flamingo Balance Test (B) 8-Foot Up & Go Test (C) Chair Sit & Reach Test (D) Standing Broad Jump\nList-II: (i) Agility & Dynamic Balance (ii) Static Balance (iii) Explosive Leg Power (iv) Lower-Body Flexibility",
    options: {
      optA: "(A) A-(ii), B-(i), C-(iv), D-(iii)",
      optB: "(B) A-(i), B-(ii), C-(iii), D-(iv)",
      optC: "(C) A-(iii), B-(iv), C-(i), D-(ii)",
      optD: "(D) A-(iv), B-(iii), C-(ii), D-(i)",
    },
    answerKey: "(A) A-(ii), B-(i), C-(iv), D-(iii)",
  },
];

// EXCLUSIVE SECTION B SLOTS (Q19-Q24): Strictly 2 Marks [1+1] or [2], NEVER 3M topics
const SEC_B_SLOTS: SlotItem[][] = [
  [
    {
      text: "State two key differences between Intramural and Extramural competitions. [1+1]",
      answerKey: "Intramurals are held within one school for its own students (1M); Extramurals are inter-school competitions representing the institution (1M).",
    },
    {
      text: "What is a 'Bye' in a knock-out fixture? State its main purpose. [1+1]",
      answerKey: "Direct entry to the second round without playing round 1 (1M); adjusts team count to powers of two and prevents early elimination of top teams (1M).",
    },
  ],
  [
    {
      text: "Mention two corrective measures for Knock Knees (Genu Valgum). [1+1]",
      answerKey: "Keep a pillow between the knees while sleeping/sitting with ankles apart (1M); practice Padmasana or horse riding (1M).",
    },
    {
      text: "Mention two corrective exercises for Flat Foot (Pes Planus). [1+1]",
      answerKey: "Walking on heels and toes (1M); picking up marbles or a towel with toes (1M).",
    },
  ],
  [
    {
      text: "Define Pranayama and state how it helps manage hypertension. [1+1]",
      answerKey: "Controlled yogic breathing regulation (1M); calms the sympathetic nervous system and helps lower blood pressure (1M).",
    },
    {
      text: "State two benefits of Bhramari Pranayama for stress and blood pressure control. [1+1]",
      answerKey: "Humming exhalation activates parasympathetic relaxation (1M); reduces mental anxiety and lowers elevated blood pressure (1M).",
    },
  ],
  [
    {
      text: "Define 'Food Intolerance' and give one common example. [1+1]",
      answerKey: "Difficulty digesting specific foods without an immediate immune reaction (1M), e.g., lactose intolerance (1M).",
    },
    {
      text: "Differentiate between Macro-nutrients and Micro-nutrients with one example each. [1+1]",
      answerKey: "Macro-nutrients are required in larger quantities for energy/growth, e.g., Carbohydrates (1M); Micro-nutrients in trace amounts for regulation/immunity, e.g., Iron (1M).",
    },
  ],
  [
    {
      text: "What is 'Second Wind' and when does an athlete experience it? [1+1]",
      answerKey: "Relief from early exercise fatigue and breathlessness (1M) as oxygen delivery and energy systems adapt during prolonged effort (1M).",
    },
    {
      text: "Define 'Stroke Volume' and state how regular aerobic training affects resting stroke volume. [1+1]",
      answerKey: "Amount of blood pumped by the left ventricle per beat (1M); regular aerobic training increases resting stroke volume (1M).",
    },
  ],
  [
    {
      text: "Expand the acronym 'PRICE' in first-aid management of soft-tissue injuries. [2]",
      answerKey: "Protection, Rest, Ice, Compression, and Elevation (2M).",
    },
    {
      text: "Differentiate between a 'Sprain' and a 'Strain' in soft-tissue injuries. [1+1]",
      answerKey: "Sprain is an overstretching or tear of a ligament at a joint (1M); Strain is an overstretching or tear of a muscle or tendon (1M).",
    },
  ],
];

// EXCLUSIVE SECTION C SLOTS (Q25-Q30): Strictly 3 Marks [1+1+1] or [1+2], ZERO overlap with B/D/E
const SEC_C_SLOTS: SlotItem[][] = [
  [
    {
      text: "“A league tournament is a better way to judge the best team of the tournament.” Justify with three points. [1+1+1]",
      answerKey: "1. Every team plays every other team (1M). 2. Eliminates accidental early knock-out (1M). 3. Provides consistent performance ranking (1M).",
    },
  ],
  [
    {
      text: "Discuss the importance of pre-competition, during-competition, and post-competition diet for an athlete. [1+1+1]",
      answerKey: "Pre: Complex carbs for glycogen stores (1M). During: Hydration and quick glucose/electrolytes (1M). Post: Protein + carbs for muscle repair and recovery (1M).",
    },
  ],
  [
    {
      text: "Explain three practical strategies to make physical education classes inclusive and accessible for CWSN. [1+1+1]",
      answerKey: "1. Modified rules and adaptive equipment (1M). 2. Multi-sensory clear instructions and peer buddy system (1M). 3. Safe, barrier-free play area (1M).",
    },
  ],
  [
    {
      text: "A gymnast holds a handstand on a balance beam and then performs a flip. Differentiate between the two types of equilibrium shown and explain their role in performance. [1+2]",
      answerKey: "Static equilibrium during handstand vs Dynamic equilibrium during flip (1M); lowering CG and controlling line of gravity ensures stability and smooth rotation (2M).",
    },
  ],
  [
    {
      text: "Describe personality and explain the Big Five dimensions of personality in sports performance. [1+2]",
      answerKey: "Consistent pattern of thoughts, feelings, and behaviour (1M); Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism impact discipline and team cohesion (2M).",
    },
  ],
  [
    {
      text: "Explain three methods of developing flexibility in athletes. [1+1+1]",
      answerKey: "1. Ballistic stretching using rhythmic momentum (1M). 2. Static stretching holding end position for 15–30 seconds (1M). 3. PNF (Proprioceptive Neuromuscular Facilitation) contract-relax method (1M).",
    },
  ],
];

// EXCLUSIVE SECTION D SLOTS (Q31-Q33): 4 Marks Case Studies [1+1+2]
const SEC_D_SLOTS: SlotItem[] = [
  {
    text: "Read the case carefully: The sports committee of Jai Arihant International School organizes an inter-house knock-out tournament with 11 teams and allots byes systematically across the upper and lower halves.\n(a) State the formula to calculate total matches in a knock-out tournament. [1]\n(b) How many teams are placed in the Upper Half and Lower Half respectively? [1]\n(c) Explain the standard sequence for allotting the first four byes in a knock-out fixture. [2]",
    answerKey: "(a) N - 1 (1M); (b) Upper Half = (11+1)/2 = 6 teams, Lower Half = (11-1)/2 = 5 teams (1M); (c) 1st Bye to last team of Lower Half, 2nd to 1st team of Upper Half, 3rd to 1st team of Lower Half, 4th to last team of Upper Half (2M).",
  },
  {
    text: "Read the case carefully: During an annual sports physiology camp, a 20-year-old male athlete performs the Harvard Step Test for 4 minutes (240 seconds) on a 20-inch bench, and his recovery pulse counts are recorded as 58, 50, and 42 beats during the three 30-second recovery intervals.\n(a) State the primary fitness component measured by the Harvard Step Test. [1]\n(b) Write the formula for calculating the Fitness Index (Long Form). [1]\n(c) Calculate the exact Fitness Index score of this athlete and interpret his fitness rating. [2]",
    answerKey: "(a) Cardiovascular / Aerobic endurance (1M); (b) (100 × test duration in seconds) / (2 × sum of three 30-sec recovery pulse counts) (1M); (c) (100 × 240) / (2 × 150) = 24000 / 300 = 80.0 (Good fitness rating) (2M).",
  },
  {
    text: "Read the case carefully: A badminton coach designs an 8-week training plan divided into a macrocycle, two mesocycles, and weekly microcycles to peak before the state championship.\n(a) Which training cycle covers the shortest duration of 3 to 10 days? [1]\n(b) Name the continuous-pace-variation method developed by Gösta Holmér for endurance. [1]\n(c) Differentiate between Isometric and Isotonic strength exercises with one example each. [2]",
    answerKey: "(a) Microcycle (1M); (b) Fartlek Training (1M); (c) Isometric: muscle length stays constant without visible joint movement, e.g., plank hold; Isotonic: visible joint movement with muscle shortening/lengthening, e.g., squats/biceps curl (2M).",
  },
];

// EXCLUSIVE SECTION E SLOTS (Q34-Q37): 5 Marks Long Answers with Symmetric OR
const SEC_E_SLOTS: SlotItem[] = [
  {
    text: "Explain any five functions of Sports Event Management and draw a league fixture of 5 teams using the Cyclic Method. [2.5+2.5]\nOR\nDraw a league fixture of 6 teams using the Staircase Method and explain two advantages and two limitations of league tournaments. [2.5+2.5]",
    answerKey: "Planning, Organizing, Staffing, Directing, Controlling (2.5M) + 5-team Cyclic 5-round fixture with fixed Team 1 (2.5M) OR 6-team Staircase 15 matches + merits/demerits.",
  },
  {
    text: "State Sir Isaac Newton's three Laws of Motion and explain their practical application in sports with suitable examples. [2+3]",
    answerKey: "1st Law (Inertia), 2nd Law (Acceleration F=ma), 3rd Law (Action-Reaction) (2M) + sporting examples like football kick, shot put, and swimming push-off (3M).",
  },
  {
    text: "What is Asthma? Mention two symptoms and explain the procedure, benefits, and contraindications of Bhujangasana in managing Asthma. [1+1+3]\nOR\nWhat is Obesity? Explain the procedure, benefits, and contraindications of Vajrasana and Ardha Matsyendrasana in preventing obesity. [1+2+2]",
    answerKey: "Chronic airway inflammation + wheezing/shortness of breath (2M) + Bhujangasana steps, chest expansion benefits, and hernia/back injury contraindications (3M).",
  },
  {
    text: "What do you understand by Circuit Training? Design a 6-station circuit training plan for beginner trainees and state two advantages. [1+3+1]\nOR\nTabulate the test items of the SAI Khelo India Fitness Test (Age group 9–18 yrs) and explain the procedure and scoring of 50m Dash and Partial Curl-Up. [1+2+2]",
    answerKey: "Station-based sequential conditioning (1M) + 6 balanced stations (3M) + time-efficiency & full-body conditioning (1M).",
  },
];

function pickVariant(pool: SlotItem[]): SlotItem {
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] || pool[0];
}

export function sanitizePhePaperQuestions(_rawList?: FullGeneratedQuestion[]): FullGeneratedQuestion[] {
  const out: FullGeneratedQuestion[] = [];

  // Q1-Q14: 14 isolated Section A MCQ buckets
  for (let i = 0; i < SEC_A_SLOTS.length; i++) {
    const picked = pickVariant(SEC_A_SLOTS[i]);
    out.push({
      qNum: out.length + 1,
      marks: 1,
      typeBadge: "MCQ",
      text: picked.text,
      options: picked.options,
      answerKey: picked.answerKey,
    });
  }

  // Q15-Q16: Mandatory Assertion-Reason
  for (let i = 0; i < SEC_A_AR.length; i++) {
    const ar = SEC_A_AR[i];
    out.push({
      qNum: out.length + 1,
      marks: 1,
      typeBadge: "MCQ",
      text: ar.text,
      options: ar.options,
      answerKey: ar.answerKey,
    });
  }

  // Q17-Q18: Mandatory Match List-I with List-II
  for (let i = 0; i < SEC_A_MATCH.length; i++) {
    const m = SEC_A_MATCH[i];
    out.push({
      qNum: out.length + 1,
      marks: 1,
      typeBadge: "MCQ",
      text: m.text,
      options: m.options,
      answerKey: m.answerKey,
    });
  }

  // Q19-Q24: Strictly 2-Mark [1+1] / [2] slots
  for (let i = 0; i < SEC_B_SLOTS.length; i++) {
    const picked = pickVariant(SEC_B_SLOTS[i]);
    out.push({
      qNum: out.length + 1,
      marks: 2,
      typeBadge: "SUBJECTIVE",
      text: picked.text,
      answerKey: picked.answerKey,
    });
  }

  // Q25-Q30: Strictly 3-Mark [1+1+1] / [1+2] slots
  for (let i = 0; i < SEC_C_SLOTS.length; i++) {
    const picked = pickVariant(SEC_C_SLOTS[i]);
    out.push({
      qNum: out.length + 1,
      marks: 3,
      typeBadge: "SUBJECTIVE",
      text: picked.text,
      answerKey: picked.answerKey,
    });
  }

  // Q31-Q33: Strictly 4-Mark Case Studies [1+1+2]
  for (let i = 0; i < SEC_D_SLOTS.length; i++) {
    const d = SEC_D_SLOTS[i];
    out.push({
      qNum: out.length + 1,
      marks: 4,
      typeBadge: "SUBJECTIVE",
      text: d.text,
      answerKey: d.answerKey,
    });
  }

  // Q34-Q37: Strictly 5-Mark Long Answers with Symmetric OR
  for (let i = 0; i < SEC_E_SLOTS.length; i++) {
    const e = SEC_E_SLOTS[i];
    out.push({
      qNum: out.length + 1,
      marks: 5,
      typeBadge: "SUBJECTIVE",
      text: e.text,
      answerKey: e.answerKey,
    });
  }

  return out;
}


const LOCKED_SEC_B_2M = [
  {
    text: "State two key differences between Intramural and Extramural competitions. [1+1]",
    answerKey: "Intramurals are held within one school for its own students (1M); Extramurals are inter-school competitions representing the institution (1M).",
  },
  {
    text: "Mention two corrective measures for Knock Knees (Genu Valgum). [1+1]",
    answerKey: "Keep a pillow between the knees while sleeping/sitting with ankles apart (1M); practice Padmasana or horse riding (1M).",
  },
  {
    text: "Define Pranayama and state how it helps manage hypertension. [1+1]",
    answerKey: "Controlled yogic breathing regulation (1M); calms the sympathetic nervous system and helps lower blood pressure (1M).",
  },
  {
    text: "Define 'Food Intolerance' and give one common example. [1+1]",
    answerKey: "Difficulty digesting specific foods without an immediate immune reaction (1M), e.g., lactose intolerance (1M).",
  },
  {
    text: "What is 'Second Wind' and when does an athlete experience it? [1+1]",
    answerKey: "Relief from early exercise fatigue and breathlessness (1M) as oxygen delivery and energy systems adapt during prolonged effort (1M).",
  },
  {
    text: "Expand the acronym 'PRICE' in first-aid management of soft-tissue injuries. [2]",
    answerKey: "Protection, Rest, Ice, Compression, and Elevation (2M).",
  },
];

export function enforceSectionB2M<T extends { qNum?: number; marks?: number; text?: string; answerKey?: string }>(list: T[]): T[] {
  if (!Array.isArray(list)) return list;
  return list.map((item, idx) => {
    if (idx >= 18 && idx <= 23) {
      const slot = LOCKED_SEC_B_2M[idx - 18];
      return {
        ...item,
        qNum: idx + 1,
        marks: 2,
        text: slot.text,
        answerKey: slot.answerKey,
      };
    }
    return item;
  });
}
