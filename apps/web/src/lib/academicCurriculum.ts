export interface ExperimentItem {
  expId: string;
  title: string;
  marks: number;
  vivaQueries?: string[];
}

export type PracticalExperiment = ExperimentItem;
export type SyllabusTopic = SyllabusUnit;

export interface SyllabusUnit {
  unitTitle: string;
  subTopics: string[];
  experiments?: ExperimentItem[];
}

export interface SubjectCurriculum {
  name: string;
  code: string;
  theoryMarks: number;
  practicalMarks: number;
  units: SyllabusUnit[];
}

export interface AcademicClass {
  id: string;
  name: string;
  availableSubjects: string[];
}

const SENIOR_SECONDARY_COMMON_ELECTIVES = [
  'Computer Science (Code 083)',
  'Informatics Practices (Code 065)',
  'Physical Education (Code 048)',
  'Yoga (Code 841)',
  'English Core (Code 301)',
  'Hindi Core (Code 302)',
  'Hindi Elective (Code 002)',
];

const SENIOR_SECONDARY_SCIENCE_SUBJECTS = [
  'Physics (Code 042)',
  'Chemistry (Code 043)',
  'Biology (Code 044)',
  'Mathematics (Code 041)',
  'Applied Mathematics (Code 241)',
  ...SENIOR_SECONDARY_COMMON_ELECTIVES,
];

const SENIOR_SECONDARY_COMMERCE_SUBJECTS = [
  'Accountancy (Code 055)',
  'Business Studies (Code 054)',
  'Economics (Code 030)',
  'Mathematics (Code 041)',
  'Applied Mathematics (Code 241)',
  ...SENIOR_SECONDARY_COMMON_ELECTIVES,
];

const SENIOR_SECONDARY_HUMANITIES_SUBJECTS = [
  'History (Code 027)',
  'Political Science (Code 028)',
  'Geography (Code 029)',
  'Economics (Code 030)',
  'Applied Mathematics (Code 241)',
  ...SENIOR_SECONDARY_COMMON_ELECTIVES,
];

export const ALL_CBSE_CLASSES: AcademicClass[] = [
  { id: 'nur', name: 'Nursery', availableSubjects: ['Foundational English & Rhymes', 'Early Mathematics & Numbers', 'EVS & Sensorial World', 'Art & Craft'] },
  { id: 'lkg', name: 'LKG', availableSubjects: ['English Phonics & Tracing', 'Number Readiness & Shapes', 'General Awareness', 'Creative Art & Motor Skills'] },
  { id: 'ukg', name: 'UKG', availableSubjects: ['English Literacy & Sight Words', 'Elementary Mathematics (1-50)', 'Environmental Studies', 'Conversation & Hindi Vyanjan'] },
  { id: 'c1', name: 'Class 1', availableSubjects: ['English (Mridang)', 'Mathematics (Joyful)', 'Hindi (Sarangi)', 'Environmental Studies', 'Computer Basics'] },
  { id: 'c2', name: 'Class 2', availableSubjects: ['English (Mridang)', 'Mathematics (Joyful)', 'Hindi (Sarangi)', 'Environmental Studies', 'Computer Basics'] },
  { id: 'c3', name: 'Class 3', availableSubjects: ['Hindi (Veena)', 'English (Santoor)', 'Mathematics (Mela)', 'The World Around Us (EVS)', 'Computer Applications'] },
  { id: 'c4', name: 'Class 4', availableSubjects: ['English', 'Mathematics', 'Hindi', 'Science Explorer', 'Social Studies', 'Coding & Computer Science'] },
  { id: 'c5', name: 'Class 5', availableSubjects: ['English', 'Mathematics', 'Hindi', 'Science Explorer', 'Social Studies', 'Coding & AI Foundations'] },
  { id: 'c6', name: 'Class 6', availableSubjects: ['English (Poorvi)', 'Mathematics (Ganita)', 'Hindi (Malhar)', 'Science (Curiosity)', 'Social Science', 'Sanskrit (Deepakam)', 'AI & Robotics'] },
  { id: 'c7', name: 'Class 7', availableSubjects: ['English Core', 'Mathematics', 'Hindi Course A', 'General Science', 'Social Science', 'Sanskrit', 'Coding & Robotics'] },
  { id: 'c8', name: 'Class 8', availableSubjects: ['English Core', 'Mathematics', 'Hindi Course A', 'General Science', 'Social Science', 'Sanskrit', 'AI & Robotics'] },
  { id: 'c9', name: 'Class 9', availableSubjects: ['English Language & Literature (184)', 'Mathematics Standard (041)', 'Science (086)', 'Social Science (087)', 'Hindi Course A (002)', 'Information Technology (402)', 'Artificial Intelligence (417)'] },
  { id: 'c10', name: 'Class 10', availableSubjects: ['Information Technology (402)', 'Artificial Intelligence (417)', 'English Language & Literature (184)', 'Mathematics Standard (041)', 'Mathematics Basic (241)', 'Science (086)', 'Social Science (087)', 'Hindi Course A (002)'] },
  { id: 'c11-sci', name: 'Class 11 (Science)', availableSubjects: SENIOR_SECONDARY_SCIENCE_SUBJECTS },
  { id: 'c11-comm', name: 'Class 11 (Commerce)', availableSubjects: SENIOR_SECONDARY_COMMERCE_SUBJECTS },
  { id: 'c11-hum', name: 'Class 11 (Humanities)', availableSubjects: SENIOR_SECONDARY_HUMANITIES_SUBJECTS },
  { id: 'c12-sci', name: 'Class 12 (Science)', availableSubjects: SENIOR_SECONDARY_SCIENCE_SUBJECTS },
  { id: 'c12-comm', name: 'Class 12 (Commerce)', availableSubjects: SENIOR_SECONDARY_COMMERCE_SUBJECTS },
  { id: 'c12-hum', name: 'Class 12 (Humanities)', availableSubjects: SENIOR_SECONDARY_HUMANITIES_SUBJECTS },
];

export const DETAILED_SYLLABUS_2026_27: Record<string, SubjectCurriculum> = {
  // ================= CLASS 11 SUBJECTS =================
  'Class 11 - Computer Science (Code 083)': {
    name: 'Computer Science (Class 11)',
    code: '083',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Computer Systems and Organisation',
        subTopics: [
          'Basic Computer Organisation: CPU, Memory, I/O Units, System Bus',
          'Primary/Secondary Memory, Cache & Number Systems (Binary, Octal, Decimal, Hex)',
          'Boolean Logic (NOT, AND, OR, NAND, NOR, XOR, XNOR) & Encoding Schemes (ASCII, ISCII, UTF-8)',
        ],
      },
      {
        unitTitle: 'Unit 2: Computational Thinking and Programming - 1',
        subTopics: [
          'Problem Solving: Algorithms, Flowcharts & Pseudocode',
          'Python Basics, Operators, Expressions, Conditional Statements & Loops',
          'Strings, Lists, Tuples & Dictionaries: Indexing, Slicing, Traversing & Built-in Methods',
        ],
      },
      {
        unitTitle: 'Unit 3: Society, Law and Ethics',
        subTopics: [
          'Digital Footprints, Netiquettes, Data Protection & Cyber Crime/Safety',
          'IPR, Copyright, Patent, Trademark, Plagiarism & FOSS Licensing',
          'E-Waste Management & Health Concerns Related to Technology Usage',
        ],
      },
    ],
  },
  'Class 11 - Informatics Practices (Code 065)': {
    name: 'Informatics Practices (Class 11)',
    code: '065',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Introduction to Computer System',
        subTopics: ['Hardware, Software, Memory Units & Types of Software', 'Number System Conversions & Boolean Logic Basics'],
      },
      {
        unitTitle: 'Unit 2: Introduction to Python',
        subTopics: ['Python Basics, Variables, Operators, Conditionals & Iterative Loops', 'Lists & Dictionaries Operations in Python'],
      },
      {
        unitTitle: 'Unit 3: Database Concepts and SQL',
        subTopics: ['Relational Database Concepts, Keys, Table Creation & Basic SQL Queries (SELECT, INSERT, UPDATE, DELETE)'],
      },
      {
        unitTitle: 'Unit 4: Emerging Trends & Societal Impacts',
        subTopics: ['AI, Machine Learning, IoT, Cloud Computing, Grid & Blockchain', 'Digital Society, Cyber Safety, E-Waste & Health Impacts'],
      },
    ],
  },
  'Class 11 - Physics (Code 042)': {
    name: 'Physics (Class 11)',
    code: '042',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Units, Measurements & Kinematics',
        subTopics: ['Units, Dimensions & Significant Figures', 'Motion in a Straight Line & Motion in a Plane (Vectors & Projectile)'],
      },
      {
        unitTitle: 'Unit 2: Laws of Motion, Work, Energy & Rotational Motion',
        subTopics: ['Newton Laws of Motion, Friction & Circular Motion', 'Work, Energy Theorem, Conservation of Energy & Collisions', 'System of Particles, Centre of Mass, Torque & Moment of Inertia'],
      },
      {
        unitTitle: 'Unit 3: Gravitation, Properties of Matter & Thermodynamics',
        subTopics: ['Kepler Laws, Universal Gravitation, Orbital & Escape Velocity', 'Elasticity, Fluid Mechanics, Thermal Properties, Thermodynamics & Kinetic Theory'],
      },
      {
        unitTitle: 'Unit 4: Oscillations & Waves',
        subTopics: ['Simple Harmonic Motion (SHM) & Pendulum', 'Wave Motion, Principle of Superposition & Standing Waves'],
      },
    ],
  },
  'Class 11 - Chemistry (Code 043)': {
    name: 'Chemistry (Class 11)',
    code: '043',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Some Basic Concepts of Chemistry & Structure of Atom',
        subTopics: ['Laws of Chemical Combination, Mole Concept, Molar Mass & Stoichiometry', 'Atomic Models (Bohr), Quantum Numbers, Orbitals & Electronic Configuration'],
      },
      {
        unitTitle: 'Unit 2: Classification of Elements & Chemical Bonding',
        subTopics: ['Modern Periodic Table & Periodic Trends (Atomic Radius, Ionisation Enthalpy, Electronegativity)', 'Ionic & Covalent Bonding, VSEPR Theory, Hybridisation & Molecular Orbital Theory'],
      },
      {
        unitTitle: 'Unit 3: Chemical Thermodynamics & Equilibrium',
        subTopics: ['System, Surroundings, First Law, Enthalpy, Hess Law & Entropy/Gibbs Energy', 'Dynamic Equilibrium, Law of Mass Action, Le Chatelier Principle, Ionic Equilibrium & pH'],
      },
      {
        unitTitle: 'Unit 4: Redox Reactions & Organic Chemistry Basics',
        subTopics: ['Oxidation Number, Redox Balancing & Electrode Concepts', 'IUPAC Nomenclature, Isomerism, Electronic Effects (Inductive, Resonance, Hyperconjugation) & Hydrocarbons'],
      },
    ],
  },
  'Class 11 - Biology (Code 044)': {
    name: 'Biology (Class 11)',
    code: '044',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Diversity of Living Organisms & Structural Organisation',
        subTopics: ['The Living World, Biological Classification, Plant Kingdom & Animal Kingdom', 'Morphology & Anatomy of Flowering Plants and Structural Organisation in Animals'],
      },
      {
        unitTitle: 'Unit 2: Cell Structure, Function & Plant Physiology',
        subTopics: ['Cell: The Unit of Life, Biomolecules & Cell Cycle/Division', 'Photosynthesis in Higher Plants, Respiration in Plants & Plant Growth and Development'],
      },
      {
        unitTitle: 'Unit 3: Human Physiology',
        subTopics: ['Breathing & Exchange of Gases, Body Fluids & Circulation, Excretory Products', 'Locomotion & Movement, Neural Control & Chemical Coordination'],
      },
    ],
  },
  'Class 11 - Mathematics (Code 041)': {
    name: 'Mathematics (Class 11)',
    code: '041',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Unit 1: Sets, Relations & Functions and Trigonometric Functions',
        subTopics: ['Sets, Subsets, Venn Diagrams & Operations on Sets', 'Relations, Functions, Domain, Range & Graphs', 'Trigonometric Functions, Identities & Equations'],
      },
      {
        unitTitle: 'Unit 2: Algebra, Sequences & Conic Sections',
        subTopics: ['Complex Numbers & Quadratic Equations, Linear Inequalities', 'Permutations & Combinations, Binomial Theorem', 'Sequences & Series (AP, GP), Straight Lines & Conic Sections (Circle, Parabola, Ellipse, Hyperbola)'],
      },
      {
        unitTitle: 'Unit 3: Limits, Derivatives, Statistics & Probability',
        subTopics: ['Introduction to 3D Geometry, Limits & Derivatives', 'Measures of Dispersion (Variance & Standard Deviation) & Probability'],
      },
    ],
  },
  'Class 11 - Applied Mathematics (Code 241)': {
    name: 'Applied Mathematics (Class 11)',
    code: '241',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Unit 1: Numbers, Quantification & Numerical Applications',
        subTopics: ['Binary Numbers, Indices, Logarithms & Mensuration', 'Average, Calendar, Clock, Speed-Time-Distance & Seating Arrangement'],
      },
      {
        unitTitle: 'Unit 2: Algebra, Functions & Calculus Basics',
        subTopics: ['Sets, Relations, Sequences & Series, Permutations & Combinations', 'Functions, Limits & Continuity, Differentiation Basics'],
      },
      {
        unitTitle: 'Unit 3: Financial Mathematics, Coordinate Geometry & Probability',
        subTopics: ['Interest, Annuities, Taxation, Bills & Straight Lines/Circles', 'Descriptive Statistics, Correlation & Probability Basics'],
      },
    ],
  },
  'Class 11 - Accountancy (Code 055)': {
    name: 'Accountancy (Class 11)',
    code: '055',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A-1: Theoretical Framework',
        subTopics: ['Introduction to Accounting: Objectives, Users & Qualitative Characteristics', 'Basic Accounting Terms & Theory Base of Accounting (GAAP, AS, Ind-AS, Cash/Accrual Basis)'],
      },
      {
        unitTitle: 'Part A-2: Accounting Process',
        subTopics: ['Source Documents, Vouchers, Accounting Equation & Rules of Debit and Credit', 'Journal, Ledger, Special Purpose Books (Cash Book & Subsidiary Books), Trial Balance & BRS', 'Depreciation, Provisions & Reserves, Bill of Exchange & Rectification of Errors'],
      },
      {
        unitTitle: 'Part B: Financial Statements of Sole Proprietorship',
        subTopics: ['Trading Account, Profit & Loss Account & Balance Sheet', 'Financial Statements with Adjustments (Closing Stock, Outstanding/Prepaid, Depreciation, Bad Debts, Provision)'],
      },
    ],
  },
  'Class 11 - Business Studies (Code 054)': {
    name: 'Business Studies (Class 11)',
    code: '054',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A: Foundations of Business',
        subTopics: ['Nature and Purpose of Business, Classification of Business Activities & Risk', 'Forms of Business Organisations: Sole Proprietorship, Partnership, HUF, Cooperative & Company', 'Public, Private and Global Enterprises & Business Services (Banking, Insurance, Telecom, Warehousing)'],
      },
      {
        unitTitle: 'Part B: Finance and Trade',
        subTopics: ['Emerging Modes of Business & Social Responsibility of Business and Business Ethics', 'Sources of Business Finance (Owned & Borrowed Funds)', 'Small Business and Entrepreneurship & Internal Trade (Wholesale, Retail, GST)'],
      },
    ],
  },
  'Class 11 - Economics (Code 030)': {
    name: 'Economics (Class 11)',
    code: '030',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A: Statistics for Economics',
        subTopics: ['Introduction, Collection, Organisation & Presentation of Data', 'Measures of Central Tendency (Mean, Median, Mode), Dispersion & Correlation', 'Introduction to Index Numbers'],
      },
      {
        unitTitle: 'Part B: Introductory Microeconomics',
        subTopics: ['Introduction to Microeconomics, Central Problems & PPC', 'Consumer Equilibrium (Utility & Indifference Curve) & Demand / Elasticity of Demand', 'Production Function, Cost, Revenue, Supply & Forms of Market (Perfect Competition)'],
      },
    ],
  },
  'Class 11 - History (Code 027)': {
    name: 'History (Class 11)',
    code: '027',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Section I–II: Writing & City Life and An Empire Across Three Continents',
        subTopics: ['Writing and City Life (Mesopotamia)', 'An Empire Across Three Continents (Roman Empire) & Nomadic Empires'],
      },
      {
        unitTitle: 'Section III–IV: Changing Cultural Traditions & Paths to Modernisation',
        subTopics: ['The Three Orders & Changing Cultural Traditions', 'Displacing Indigenous Peoples & Paths to Modernisation'],
      },
    ],
  },
  'Class 11 - Political Science (Code 028)': {
    name: 'Political Science (Class 11)',
    code: '028',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A: Indian Constitution at Work',
        subTopics: ['Constitution: Why and How, Rights in the Indian Constitution', 'Election and Representation, Executive, Legislature & Judiciary', 'Federalism, Local Governments & Constitution as a Living Document'],
      },
      {
        unitTitle: 'Part B: Political Theory',
        subTopics: ['Political Theory: An Introduction, Liberty & Equality', 'Social Justice, Rights, Citizenship, Nationalism & Secularism'],
      },
    ],
  },
  'Class 11 - Geography (Code 029)': {
    name: 'Geography (Class 11)',
    code: '029',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Part A: Fundamentals of Physical Geography',
        subTopics: ['Geography as a Discipline, Interior of the Earth & Distribution of Oceans and Continents', 'Landforms and their Evolution, Composition & Structure of Atmosphere, Solar Radiation & Winds', 'Water in the Oceans & Biodiversity and Conservation'],
      },
      {
        unitTitle: 'Part B: India — Physical Environment',
        subTopics: ['India Location, Structure and Physiography', 'Drainage System, Climate, Natural Vegetation & Soils'],
      },
    ],
  },
  'Class 11 - Physical Education (Code 048)': {
    name: 'Physical Education (Class 11)',
    code: '048',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1–3: Changing Trends, Olympism & Yoga',
        subTopics: ['Changing Trends & Career in Physical Education & Khelo India / Fit India', 'Olympic Value Education, Ancient & Modern Olympics', 'Yoga: Meaning, Importance, Kriyas, Pranayama & Meditation'],
      },
      {
        unitTitle: 'Unit 4–6: CWSN, Physical Fitness & Test, Measurement & Evaluation',
        subTopics: ['Physical Education & Sports for CWSN (Divyang)', 'Physical Fitness, Wellness & Lifestyle', 'Test, Measurement & Evaluation (BMI, Waist-Hip Ratio, Fitness Tests)'],
      },
      {
        unitTitle: 'Unit 7–10: Anatomy, Biomechanics, Psychology & Training',
        subTopics: ['Fundamentals of Anatomy, Physiology & Kinesiology in Sports', 'Fundamentals of Biomechanics & Sports Psychology', 'Training and Doping in Sports'],
      },
    ],
  },
  'Class 11 - Yoga (Code 841)': {
    name: 'Yoga (Class 11)',
    code: '841',
    theoryMarks: 50,
    practicalMarks: 50,
    units: [
      {
        unitTitle: 'Unit 1: Introduction to Yoga & Yogic Practices',
        subTopics: ['History, Etymology & Definitions of Yoga', 'Ashtanga Yoga, Shatkarma, Asanas, Pranayama & Mudras'],
      },
      {
        unitTitle: 'Unit 2: Yoga for Health Promotion & Lifestyle',
        subTopics: ['Yogic Diet, Stress Management & Preventive Health through Yoga'],
      },
    ],
  },
  'Class 11 - English Core (Code 301)': {
    name: 'English Core (Class 11)',
    code: '301',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Section A & B: Reading and Grammar / Writing Skills',
        subTopics: ['Unseen Factual & Discursive Passages, Note Making & Summarisation', 'Tenses, Clauses, Re-ordering of Sentences, Poster, Classified Ads, Speech & Debate'],
      },
      {
        unitTitle: 'Section C: Literature (Hornbill & Snapshots)',
        subTopics: ['Hornbill Prose & Poetry: The Portrait of a Lady, We are Not Afraid to Die, Discovering Tut, A Photograph, The Laburnum Top, The Voice of the Rain, Childhood', 'Snapshots: The Summer of the Beautiful White Horse, The Address, Mother Day, Birth, The Tale of Melon City'],
      },
    ],
  },
  'Class 11 - Hindi Core (Code 302)': {
    name: 'Hindi Core (Class 11)',
    code: '302',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'खंड क व ख: अपठित बोध और अभिव्यक्ति व माध्यम',
        subTopics: ['अपठित गद्यांश एवं काव्यांश', 'जनसंचार माध्यम, डायरी लेखन, कथा/पटकथा लेखन, कार्यालयी लेखन व पत्र'],
      },
      {
        unitTitle: 'खंड ग: आरोह भाग-1 एवं वितान भाग-1',
        subTopics: ['आरोह काव्य व गद्य खंड: कबीर, मीरा, घर की याद, चंपा काले अक्षर नहीं चीन्हती, नमक का दरोगा, मियाँ नसीरुद्दीन, अपू के साथ ढाई साल, विदाई संभाषण', 'वितान भाग-1: भारतीय गायिकाओं में बेजोड़ - लता मंगेशकर, राजस्थान की रजत बूंदें, आलो आँधारि'],
      },
    ],
  },
  'Class 11 - Hindi Elective (Code 002)': {
    name: 'Hindi Elective (Class 11)',
    code: '002',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'खंड क व ख: अपठित बोध और अभिव्यक्ति व माध्यम',
        subTopics: ['अपठित गद्यांश एवं काव्यांश', 'जनसंचार माध्यम, पत्रकारिता, रचनात्मक एवं कार्यालयी लेखन'],
      },
      {
        unitTitle: 'खंड ग: अंतरा भाग-1 एवं अंतराल भाग-1',
        subTopics: ['अंतरा काव्य व गद्य खंड: कबीर, सूरदास, देव, पद्माकर, सुमित्रानंदन पंत, महादेवी वर्मा, ईदगाह, दोपहर का भोजन, टॉर्च बेचनेवाले, गूँगे', 'अंतराल भाग-1: अंडे के छिलके, हुसैन की कहानी अपनी ज़बानी, आवारा मसीहा'],
      },
    ],
  },

  // ================= CLASS 12 SUBJECTS =================
  'Computer Science (Code 083)': {
    name: 'Computer Science',
    code: '083',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Computational Thinking and Programming - 2',
        subTopics: [
          'Revision of Python Basics, Lists, Tuples, Dictionaries & Strings',
          'Functions: Built-in, Module & User-Defined, Positional/Default/Keyword Arguments, Return Values',
          'Scope of Variables: Global vs Local Scope & Exception Handling (try, except, else, finally)',
          'Text File Handling (open, read, readline, readlines, write, writelines, seek, tell)',
          'Binary File Handling using pickle Module (dump, load)',
          'CSV File Handling using csv Module (reader, writer, delimiter, lineterminator)',
          'Data Structure: Stack using Python List (Push and Pop operations)',
        ],
      },
      {
        unitTitle: 'Unit 2: Computer Networks',
        subTopics: [
          'Evolution of Networking: ARPANET, Internet, Interspace & Data Communication Terminologies',
          'Transmission Media (Wired & Wireless) & Network Devices (Modem, Ethernet Card, RJ45, Repeater, Hub, Switch, Router, Gateway)',
          'Network Topologies & Types (PAN, LAN, MAN, WAN; Bus, Star, Tree) & Network Protocols (HTTP, FTP, PPP, SMTP, TCP/IP, POP3, HTTPS, Telnet)',
          'Introduction to Web Services: WWW, HTML, XML, Domain Names, URL, Website, Web Browser, Web Server, Web Hosting',
        ],
      },
      {
        unitTitle: 'Unit 3: Database Management',
        subTopics: [
          'Database Concepts & Relational Data Model (Relation, Tuple, Attribute, Domain, Degree, Cardinality, Keys)',
          'Structured Query Language (SQL): DDL, DML, WHERE, BETWEEN, IN, LIKE, IS NULL, ORDER BY, DISTINCT',
          'Aggregate Functions (MAX, MIN, AVG, SUM, COUNT), GROUP BY, HAVING & Joins',
          'Interface of Python with SQLite / MySQL (mysql.connector: connect, cursor, execute, fetchone, fetchall, rowcount, commit)',
        ],
      },
    ],
  },
  'Informatics Practices (Code 065)': {
    name: 'Informatics Practices',
    code: '065',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Data Handling using Pandas & Data Visualisation',
        subTopics: [
          'Python Pandas: Series & DataFrame Creation, Indexing, Slicing & Filtering',
          'DataFrame Operations: Adding/Deleting Columns/Rows, Boolean Indexing & Iteration',
          'Matplotlib Plotting: Line Plot, Bar Chart & Histogram with Labels, Title & Legend',
        ],
      },
      {
        unitTitle: 'Unit 2: Database Query using SQL',
        subTopics: [
          'Math, String & Date Functions in SQL',
          'Aggregate Functions (COUNT, MAX, MIN, AVG, SUM), GROUP BY, ORDER BY & HAVING',
          'Equi-Join on Two Tables',
        ],
      },
      {
        unitTitle: 'Unit 3: Introduction to Computer Networks & Societal Impacts',
        subTopics: [
          'Network Types (PAN, LAN, MAN, WAN), Topologies, Devices & Networking Protocols',
          'Digital Footprint, Cyber Crime, Cyber Safety, IPR, E-Waste & Health Hazards',
        ],
      },
    ],
  },
  'Physics (Code 042)': {
    name: 'Physics',
    code: '042',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Electrostatics & Current Electricity',
        subTopics: ['Electric Charges, Coulomb Law, Electric Field, Dipole & Gauss Law', 'Electrostatic Potential, Capacitors, Current Electricity, Kirchhoff Rules & Wheatstone Bridge'],
      },
      {
        unitTitle: 'Unit 2: Magnetic Effects of Current, Magnetism & EMI/AC',
        subTopics: ['Biot-Savart Law, Ampere Law, Moving Coil Galvanometer & Magnetic Properties', 'Faraday & Lenz Laws, Eddy Currents, Self/Mutual Inductance, AC Circuits, LCR Resonance & Transformer'],
      },
      {
        unitTitle: 'Unit 3: Optics (Ray & Wave Optics)',
        subTopics: ['Reflection, Refraction, Lenses, Prisms & Optical Instruments', 'Huygens Principle, Interference (YDSE) & Diffraction'],
      },
      {
        unitTitle: 'Unit 4: Modern Physics & Electronic Devices',
        subTopics: ['Dual Nature of Radiation & Matter, Atoms & Nuclei', 'Semiconductor Electronics: p-n Junction Diode, Rectifier & Characteristics'],
      },
    ],
  },
  'Chemistry (Code 043)': {
    name: 'Chemistry',
    code: '043',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Solutions, Electrochemistry & Chemical Kinetics',
        subTopics: ['Types of Solutions, Raoult Law, Colligative Properties & Van Hoff Factor', 'Conductance, Galvanic Cells, Nernst Equation, Gibbs Energy & Batteries', 'Rate of Reaction, Order, Molecularity, Integrated Rate Equations & Arrhenius Equation'],
      },
      {
        unitTitle: 'Unit 2: d- and f-Block Elements & Coordination Compounds',
        subTopics: ['Transition Elements, Lanthanoids, Actinoids & Potassium Permanganate/Dichromate', 'Werner Theory, IUPAC Naming, Isomerism, VBT & Crystal Field Theory (CFT)'],
      },
      {
        unitTitle: 'Unit 3: Organic Chemistry (Haloalkanes to Biomolecules)',
        subTopics: ['Haloalkanes & Haloarenes (SN1, SN2 Mechanisms) & Alcohols, Phenols, Ethers', 'Aldehydes, Ketones, Carboxylic Acids & Amines (Diazonium Salts)', 'Biomolecules: Carbohydrates, Proteins, Enzymes, Vitamins & Nucleic Acids'],
      },
    ],
  },
  'Biology (Code 044)': {
    name: 'Biology',
    code: '044',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Reproduction',
        subTopics: ['Sexual Reproduction in Flowering Plants', 'Human Reproduction, Gametogenesis, Menstrual Cycle, Fertilisation & Embryonic Development', 'Reproductive Health, Contraception & Assisted Reproductive Technologies (ART)'],
      },
      {
        unitTitle: 'Unit 2: Genetics and Evolution',
        subTopics: ['Principles of Inheritance, Sex Determination & Genetic Disorders', 'Molecular Basis of Inheritance: DNA Replication, Transcription, Translation & Lac Operon', 'Evolution, Darwinism, Hardy-Weinberg Principle & Human Evolution'],
      },
      {
        unitTitle: 'Unit 3: Biology in Human Welfare & Biotechnology',
        subTopics: ['Human Health & Diseases, Immunity, Pathogens & Microbes in Human Welfare', 'Biotechnology: Principles, Processes (PCR, rDNA) & Applications in Agriculture/Medicine'],
      },
      {
        unitTitle: 'Unit 4: Ecology',
        subTopics: ['Organisms and Populations & Ecosystem (Energy Flow, Productivity, Pyramids)', 'Biodiversity and Conservation'],
      },
    ],
  },
  'Mathematics (Code 041)': {
    name: 'Mathematics',
    code: '041',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Unit 1: Relations, Functions & Inverse Trigonometric Functions',
        subTopics: ['Reflexive, Symmetric, Transitive & Equivalence Relations; One-One, Onto & Composition', 'Inverse Trigonometric Functions: Domain, Range & Principal Value Branch'],
      },
      {
        unitTitle: 'Unit 2: Algebra (Matrices & Determinants)',
        subTopics: ['Matrices: Types, Operations, Transpose, Symmetric & Skew-Symmetric', 'Determinants, Adjoint, Inverse & System of Linear Equations using Matrix Method'],
      },
      {
        unitTitle: 'Unit 3: Calculus (Differential & Integral Calculus)',
        subTopics: ['Continuity, Differentiability & Applications of Derivatives (Monotonicity, Maxima & Minima)', 'Indefinite/Definite Integrals, Application of Integrals & Differential Equations'],
      },
      {
        unitTitle: 'Unit 4: Vectors, 3D Geometry, LPP & Probability',
        subTopics: ['Vectors & Three Dimensional Geometry (Lines & Angles)', 'Linear Programming (Graphical LPP) & Probability (Conditional, Multiplication, Bayes Theorem)'],
      },
    ],
  },
  'Applied Mathematics (Code 241)': {
    name: 'Applied Mathematics',
    code: '241',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Unit 1: Numbers, Quantification & Numerical Applications',
        subTopics: ['Modulo Arithmetic, Congruence Modulo & Mixture/Allegation Problems', 'Boats & Streams, Pipes & Cisterns, Races & Games'],
      },
      {
        unitTitle: 'Unit 2: Algebra & Calculus',
        subTopics: ['Matrices & Determinants Applications', 'Differentiation, Marginal Cost/Revenue, Maxima/Minima, Integration & Area Under Curves'],
      },
      {
        unitTitle: 'Unit 3: Probability Distributions & Inferential Statistics',
        subTopics: ['Random Variables, Probability Distribution, Binomial, Poisson & Normal Distribution', 't-Test, Hypothesis Testing & Sampling'],
      },
      {
        unitTitle: 'Unit 4: Index Numbers, Time Series & Financial Mathematics',
        subTopics: ['Index Numbers (Laspeyres, Paasche, Cost of Living) & Time Series (Moving Average, Least Squares)', 'Perpetuity, Sinking Funds, EMI, CAGR & Bonds'],
      },
    ],
  },
  'Accountancy (Code 055)': {
    name: 'Accountancy',
    code: '055',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A-1: Accounting for Partnership Firms',
        subTopics: ['Fundamentals: Partnership Deed, P&L Appropriation, Fixed vs Fluctuating Capital & Past Adjustments', 'Goodwill Valuation & Change in Profit Sharing Ratio', 'Admission, Retirement, Death of a Partner & Dissolution of Partnership Firm'],
      },
      {
        unitTitle: 'Part A-2: Accounting for Companies',
        subTopics: ['Accounting for Share Capital: Issue, Forfeiture & Reissue of Shares', 'Accounting for Debentures: Issue, Collateral Security & Redemption Terms'],
      },
      {
        unitTitle: 'Part B: Financial Statement Analysis & Cash Flow Statement',
        subTopics: ['Comparative & Common Size Statements and Accounting Ratios (Liquidity, Solvency, Activity, Profitability)', 'Cash Flow Statement (Operating, Investing & Financing Activities)'],
      },
    ],
  },
  'Business Studies (Code 054)': {
    name: 'Business Studies',
    code: '054',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A: Principles and Functions of Management',
        subTopics: ['Nature & Significance of Management, Principles of Management (Fayol & Taylor) & Business Environment', 'Planning, Organising, Staffing, Directing & Controlling'],
      },
      {
        unitTitle: 'Part B: Business Finance and Marketing',
        subTopics: ['Financial Management (Capital Structure, Working Capital) & Financial Markets (SEBI, Stock Exchange)', 'Marketing Management (4 Ps: Product, Price, Place, Promotion) & Consumer Protection'],
      },
    ],
  },
  'Economics (Code 030)': {
    name: 'Economics',
    code: '030',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A: Introductory Macroeconomics',
        subTopics: ['National Income and Related Aggregates (GDP, GNP, NNP, Methods of Calculation)', 'Money and Banking (Central Bank, Credit Creation) & Determination of Income and Employment (AD-AS, Multiplier)', 'Government Budget and the Economy & Balance of Payments / Foreign Exchange Rate'],
      },
      {
        unitTitle: 'Part B: Indian Economic Development',
        subTopics: ['Development Experience (1947–90) & Economic Reforms since 1991 (LPG)', 'Current Challenges: Human Capital Formation, Rural Development, Employment & Sustainable Development', 'Comparative Development Experiences of India and its Neighbours (China, Pakistan)'],
      },
    ],
  },
  'History (Code 027)': {
    name: 'History',
    code: '027',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part I: Themes in Indian History (Bricks, Beads & Bones to Bhakti-Sufi)',
        subTopics: ['Harappan Civilization, Early States & Economies (c. 600 BCE–600 CE)', 'Kinship, Caste & Class; Cultural Developments (c. 600 BCE–600 CE)', 'Agrarian Relations (Ain-i-Akbari) & Bhakti-Sufi Traditions'],
      },
      {
        unitTitle: 'Part II & III: An Imperial Capital Vijayanagara to Framing the Constitution',
        subTopics: ['Vijayanagara Empire & Peasants, Zamindars and the State', 'Colonialism and the Countryside, Rebels and the Raj (1857)', 'Mahatma Gandhi & Nationalist Movement, Framing the Constitution'],
      },
    ],
  },
  'Political Science (Code 028)': {
    name: 'Political Science',
    code: '028',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Part A: Contemporary World Politics',
        subTopics: ['The End of Bipolarity & Contemporary Centres of Power', 'Contemporary South Asia, International Organisations & Security in Contemporary World', 'Environment and Natural Resources & Globalisation'],
      },
      {
        unitTitle: 'Part B: Politics in India Since Independence',
        subTopics: ['Challenges of Nation-Building, Era of One-Party Dominance & Planned Development', 'India External Relations, Challenges to Congress System & Crisis of Democratic Order', 'Regional Aspirations & Recent Developments in Indian Politics'],
      },
    ],
  },
  'Geography (Code 029)': {
    name: 'Geography',
    code: '029',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Part A: Fundamentals of Human Geography',
        subTopics: ['Human Geography: Nature and Scope', 'People: Population Distribution, Density, Growth, Composition & Human Development', 'Human Activities (Primary, Secondary, Tertiary, Quaternary) & Transport, Communication, Trade'],
      },
      {
        unitTitle: 'Part B: India — People and Economy',
        subTopics: ['Population & Migration Types, Human Settlements', 'Land Resources, Agriculture, Water Resources, Mineral & Energy Resources', 'Planning, Sustainable Development, Transport, Communication & International Trade'],
      },
    ],
  },
  'Physical Education (Code 048)': {
    name: 'Physical Education',
    code: '048',
    theoryMarks: 70,
    practicalMarks: 30,
    units: [
      {
        unitTitle: 'Unit 1: Management of Sporting Events',
        subTopics: ['Functions of Sports Events Management', 'Fixtures (Knock-out, League/Round-Robin, Seeding & Byes)', 'Intramural & Extramural Tournaments & Community Sports']
      },
      {
        unitTitle: 'Unit 2: Children and Women in Sports',
        subTopics: ['Exercise Guidelines for Different Age Groups', 'Common Postural Deformities (Knock Knees, Bow Legs, Flat Foot, Kyphosis, Lordosis, Scoliosis)', 'Special Consideration (Menarche, Menstrual Dysfunction) & Female Athlete Triad']
      },
      {
        unitTitle: 'Unit 3: Yoga as Preventive Measure for Lifestyle Disease',
        subTopics: ['Obesity (Vajrasana, Hastasana, Trikonasana)', 'Diabetes (Bhujangasana, Paschimottanasana, Pawanmuktasana, Ardha Matsyendrasana)', 'Asthma, Hypertension & Back Pain (Procedure, Benefits & Contraindications)']
      },
      {
        unitTitle: 'Unit 4: Physical Education and Sports for CWSN',
        subTopics: ['Organizations Promoting Disability Sports (Special Olympics, Paralympics, Deaflympics)', 'Concept of Classification & Divisioning in Sports', 'Concept of Inclusion in Sports & Strategies to Make Physical Activities Accessible']
      },
      {
        unitTitle: 'Unit 5: Sports and Nutrition',
        subTopics: ['Concept of Balanced Diet & Nutrition', 'Macro & Micro Nutrients (Carbohydrates, Proteins, Fats, Vitamins & Minerals)', 'Nutritive & Non-Nutritive Components of Diet & Eating for Weight Control']
      },
      {
        unitTitle: 'Unit 6: Test and Measurement in Sports',
        subTopics: ['SAI Khelo India Fitness Test (Age Group 5–8 & 9–18 Years)', 'Computing Basal Metabolic Rate (BMR)', 'Rikli & Jones Senior Citizen Fitness Test']
      },
      {
        unitTitle: 'Unit 7: Physiology and Injuries in Sports',
        subTopics: ['Physiological Factors Determining Components of Physical Fitness', 'Effect of Exercise on Muscular & Cardio-Respiratory System', 'Sports Injuries: Classification (Soft Tissue, Bone & Joint) & First Aid']
      },
      {
        unitTitle: 'Unit 8: Biomechanics and Sports',
        subTopics: ['Newton’s Laws of Motion & Their Application in Sports', 'Types of Levers & Their Application in Sports', 'Equilibrium (Static & Dynamic), Friction & Projectile in Sports']
      },
      {
        unitTitle: 'Unit 9: Psychology and Sports',
        subTopics: ['Personality: Definitions & Types (Jung Classification & Big Five Theory)', 'Motivation: Types & Techniques', 'Exercise Adherence, Strategies for Enhancing Adherence, Aggression & Psychological Attributes']
      },
      {
        unitTitle: 'Unit 10: Training in Sports',
        subTopics: ['Concept of Talent Identification & Talent Development in Sports', 'Introduction to Sports Training Cycle (Micro, Meso, Macro Cycle)', 'Types & Methods to Develop Strength, Endurance, Speed, Flexibility & Coordinative Abilities']
      }
    ]
  },
  'Yoga (Code 841)': {
    name: 'Yoga',
    code: '841',
    theoryMarks: 50,
    practicalMarks: 50,
    units: [
      {
        unitTitle: 'Unit 1: Introduction to Yoga and Yogic Practices - II',
        subTopics: ['Shatkarma (Dhauti, Neti, Trataka, Kapalabhati), Yogic Sukshma Vyayama & Surya Namaskar', 'Asanas, Pranayama, Bandhas & Mudras'],
      },
      {
        unitTitle: 'Unit 2: Introduction to Yoga Texts & Yoga for Health Promotion',
        subTopics: ['Patanjali Yoga Sutras, Bhagavad Gita & Hatha Yoga Pradipika Concepts', 'Yogic Management of Common Lifestyle Disorders & Stress'],
      },
    ],
  },
  'English Core (Code 301)': {
    name: 'English Core',
    code: '301',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'Section A: Reading Skills (Unseen Passages)',
        subTopics: ['Unseen Discursive Passage (Factual, Inference, Vocabulary)', 'Unseen Case-Based Factual Passage with Statistical / Tabular Data'],
      },
      {
        unitTitle: 'Section B: Creative Writing Skills',
        subTopics: ['Notice Writing (Formal School / Event Notice)', 'Formal & Informal Invitation Replies and Card/Letter Invitations', 'Letter to the Editor / Job Application with Bio-Data', 'Article Writing & Report Writing'],
      },
      {
        unitTitle: 'Section C: Literature (Flamingo & Vistas)',
        subTopics: ['Flamingo Prose: The Last Lesson, Lost Spring, Deep Water, The Rattrap, Indigo, Poets and Pancakes, The Interview, Going Places', 'Flamingo Poetry: My Mother at Sixty-Six, Keeping Quiet, A Thing of Beauty, A Roadside Stand, Aunt Jennifer Tigers', 'Vistas: The Third Level, The Tiger King, Journey to the End of the Earth, The Enemy, On the Face of It, Memories of Childhood'],
      },
    ],
  },
  'Hindi Core (Code 302)': {
    name: 'Hindi Core',
    code: '302',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'खंड क: अपठित बोध',
        subTopics: ['अपठित गद्यांश (बोध, विश्लेषण एवं शीर्षक)', 'अपठित काव्यांश (भावार्थ, शिल्प एवं काव्यात्मक प्रश्न)'],
      },
      {
        unitTitle: 'खंड ख: अभिव्यक्ति और माध्यम (रचनात्मक लेखन)',
        subTopics: ['विभिन्न माध्यमों के लिए लेखन (पत्रकारिता, समाचार, फीचर व आलेख)', 'कहानी, नाटक, कविता लेखन व संवाद/विज्ञापन', 'औपचारिक पत्र, अप्रत्याशित विषयों पर लेखन'],
      },
      {
        unitTitle: 'खंड ग: पाठ्यपुस्तक (आरोह भाग-2 एवं वितान भाग-2)',
        subTopics: ['आरोह काव्य खंड: आत्मपरिचय, दिन जल्दी-जल्दी ढलता है, पतंग, कविता के बहाने, कैमरे में बंद अपाहिज, उषा, बादल राग, कवितावली, रुबाइयाँ, छोटा मेरा खेत', 'आरोह गद्य खंड: भक्तिन, बाज़ार दर्शन, काले मेघा पानी दे, पहलवान की ढोलक, चार्ली चैप्लिन, नमक, शिरीष के फूल, श्रम विभाजन और जाति प्रथा', 'वितान भाग-2: सिल्वर वैडिंग, जूझ, अतीत में दबे पाँव'],
      },
    ],
  },
  'Hindi Elective (Code 002)': {
    name: 'Hindi Elective',
    code: '002',
    theoryMarks: 80,
    practicalMarks: 20,
    units: [
      {
        unitTitle: 'खंड क: अपठित गद्यांश एवं काव्यांश',
        subTopics: ['अपठित गद्यांश पर आधारित बहुविकल्पीय एवं वर्णनात्मक प्रश्न', 'अपठित काव्यांश पर आधारित विश्लेषण एवं सौंदर्यबोध'],
      },
      {
        unitTitle: 'खंड ख: अभिव्यक्ति और माध्यम',
        subTopics: ['जनसंचार माध्यम और पत्रकारिता के विविध आयाम', 'विविध क्षेत्रों में पत्रकारिता, लेखन प्रक्रिया व रचनात्मक लेखन'],
      },
      {
        unitTitle: 'खंड ग: अंतरा भाग-2 एवं अंतराल भाग-2',
        subTopics: ['अंतरा काव्य खंड: देवसेना का गीत, कार्नेलिया का गीत, गीत गाने दो मुझे, सरोज-स्मृति, यह दीप अकेला, मैंने देखा एक बूंद, बनारस, दिशा, भरत-राम का प्रेम, तुलसीदास', 'अंतरा गद्य खंड: प्रेमचंद (सूरदास की झोंपड़ी), सुमिरिनी के मनके, कच्चा चिट्ठा, संवदिया, गांधी, नेहरू, शमशेर बहादुर सिंह, जहाँ कोई वापसी नहीं, दूसरी', 'अंतराल भाग-2: सूरदास की झोंपड़ी (पूरक), आरोहण, बिस्कोहर की माटी, अपना मालवा - खाऊ-उजाड़ू सभ्यता में'],
      },
    ],
  },
};
