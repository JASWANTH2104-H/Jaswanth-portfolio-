export type ProjectCategory = 'All' | 'Security' | 'Web App';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  typeLabel: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  role: string;
  shortDescription: string;
  fullSummary: string;
  problem: string;
  implementation: string;
  learnings: string[];
  technologies: string[];
  imageUrl: string;
  imageAlt: string;
  liveDemoUrl: string;
  githubUrl: string;
}

export interface SkillGroup {
  number: string;
  title: string;
  summary: string;
  items: string[];
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  location: string;
  highlights: string;
}

export interface EssayItem {
  id: string;
  title: string;
  date: string;
  readTime: string;
  topic: string;
  excerpt: string;
  paragraphs: string[];
}

export const CONTACT_INFO = {
  email: 'ammaammulu50@gmail.com',
  phoneDisplay: '7569090738',
  phoneHref: 'tel:+917569090738',
};

export const HERO_PORTRAIT = {
  src: '/src/assets/images/jaswanth_pro_headshot_1797862685095.jpg',
  alt: 'Professional studio headshot of Jaswanth Seemala in a dark navy blazer and slate-grey collared shirt.',
};

export const HERO_HIGHLIGHTS = [
  { value: 'Fresher', label: 'Seeking entry-level software roles' },
  { value: '3 Projects', label: 'Security & full-stack web builds' },
  { value: 'Python · JS', label: 'Core languages & problem solving' },
  { value: '2026–2029', label: 'Postgraduate candidate' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cryptography-steganography',
    index: '01',
    title: 'Cryptography & Steganography Suite',
    typeLabel: 'Academic & Personal Project',
    category: 'Security',
    year: '2026',
    role: 'Sole Developer',
    shortDescription:
      'Dual-layer security tool that encrypts confidential text messages and embeds the ciphertext invisibly inside lossless PNG images.',
    fullSummary:
      'Built an end-to-end encryption and image hiding application combining symmetric cryptography with Least Significant Bit (LSB) steganography so secret messages stay both unreadable and undetectable.',
    problem:
      'Sending encrypted text alone still reveals that sensitive communication is taking place, while plain steganography exposes hidden payloads if someone inspects the image pixel bits.',
    implementation:
      'Implemented password-based key derivation and AES encryption to turn plaintext into authenticated ciphertext before embedding bits across RGB color channels of PNG images with automatic integrity checks on extraction.',
    learnings: [
      'AES symmetric encryption, salt generation, and key derivation basics',
      'Lossless vs. lossy compression effects on pixel-level LSB encoding',
      'Binary serialization, delimiter markers, and safe error handling on wrong keys',
    ],
    technologies: ['Python', 'AES Encryption', 'LSB Steganography', 'Pillow', 'HTML/CSS'],
    imageUrl: '/src/assets/images/project_crypto_steg_1797862134592.jpg',
    imageAlt: 'Brushed aluminum lock cylinder beside an optical glass cube showing geometric pixel refraction on grey stone.',
    liveDemoUrl: '#demo-cryptography-steganography',
    githubUrl: 'https://github.com/jaswanthseemala/cryptography-steganography',
  },
  {
    id: 'url-analyzer',
    index: '02',
    title: 'URL Analyzer',
    typeLabel: 'Cybersecurity Web Tool',
    category: 'Security',
    year: '2025',
    role: 'Sole Developer',
    shortDescription:
      'Web application that inspects submitted links for phishing heuristics, suspicious URL structure, encoding tricks, and protocol safety.',
    fullSummary:
      'Developed an interactive URL inspection tool that parses incoming links and flags common risk signals—such as IP-based hosts, excessive subdomains, homograph keywords, and insecure HTTP schemes—before users visit them.',
    problem:
      'Everyday users frequently click shortened or obfuscated phishing links because raw browser previews make deceptive domains hard to spot at a glance.',
    implementation:
      'Created a structured URL parser breaking each link into scheme, hostname, path, and query parameters, then running rule-based heuristic checks to produce a clear risk breakdown and plain-language safety explanation.',
    learnings: [
      'URL anatomy, percent-encoding, punycode, and common phishing patterns',
      'Input sanitization to avoid blindly fetching or executing untrusted links',
      'Designing clear, scannable feedback states explaining why a link looks risky',
    ],
    technologies: ['Python', 'JavaScript', 'React', 'REST API', 'Regex'],
    imageUrl: '/src/assets/images/project_url_analyzer_1797862135318.jpg',
    imageAlt: 'Silver laptop edge beside a minimalist optical glass magnifier on a cool concrete desk with morning shadows.',
    liveDemoUrl: '#demo-url-analyzer',
    githubUrl: 'https://github.com/jaswanthseemala/url-analyzer',
  },
  {
    id: 'petis-care',
    index: '03',
    title: 'Petis Care',
    typeLabel: 'Full-Stack Web App',
    category: 'Web App',
    year: '2025',
    role: 'Sole Developer',
    shortDescription:
      'Responsive pet care web application helping pet owners track daily routines, vaccination schedules, vet visits, and pet profiles.',
    fullSummary:
      'Designed and built a clean pet wellness companion app where owners can manage multiple pet profiles, log feeding and grooming tasks, record vaccination dates, and keep essential care details organized in one place.',
    problem:
      'Pet owners often scatter vaccination records, medication reminders, and feeding notes across paper booklets, phone alarms, and chat threads.',
    implementation:
      'Structured CRUD workflows for pets, health notes, and care reminders with responsive mobile-first layouts, form validation, clean card organization, and persistent data storage.',
    learnings: [
      'Relational data modeling for users, pet profiles, and care schedules',
      'Building accessible, responsive forms and dashboard views with React',
      'Managing client-side state updates, filtering, and validation cleanly',
    ],
    technologies: ['React', 'JavaScript', 'HTML/CSS', 'Tailwind CSS', 'Node.js'],
    imageUrl: '/src/assets/images/project_petis_care_1797862136453.jpg',
    imageAlt: 'Healthy shiba inu dog sitting calmly beside a matte ceramic pet bowl on a sunlit concrete studio floor.',
    liveDemoUrl: '#demo-petis-care',
    githubUrl: 'https://github.com/jaswanthseemala/petis-care',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    number: '01',
    title: 'Programming Languages',
    summary:
      'Writing clear, readable code for web applications, scripting, and core data structures & algorithms.',
    items: ['Python', 'JavaScript (ES6+)', 'TypeScript', 'Java', 'SQL'],
  },
  {
    number: '02',
    title: 'Web Development',
    summary:
      'Building responsive user interfaces and RESTful backend endpoints with modern browser fundamentals.',
    items: ['HTML5', 'CSS3', 'Tailwind CSS', 'React', 'Node.js', 'Express'],
  },
  {
    number: '03',
    title: 'Security Concepts',
    summary:
      'Hands-on academic and project experience in data confidentiality, steganography, and link safety checks.',
    items: ['AES Encryption', 'LSB Steganography', 'URL Parsing', 'Phishing Heuristics', 'Input Validation'],
  },
  {
    number: '04',
    title: 'Tools & Databases',
    summary:
      'Comfortable with everyday version control, relational database design, and local debugging workflows.',
    items: ['Git & GitHub', 'PostgreSQL / MySQL', 'VS Code', 'Postman', 'Linux CLI'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    period: '2026 — 2029',
    degree: 'Postgraduate Degree (Pursuing)',
    institution: 'Computer Science & Applications',
    location: 'India',
    highlights:
      'Building deeper foundations in Data Structures & Algorithms, Computer Networks, Cryptography & Network Security, Operating Systems, and Database Management Systems.',
  },
  {
    period: '2025 — 2026',
    degree: 'Self-Directed Project Building',
    institution: 'Cryptography, Web Security & Full-Stack Practice',
    location: 'GitHub Portfolio',
    highlights:
      'Applied coursework concepts directly into working apps—shipping Cryptography & Steganography Suite, URL Analyzer, and Petis Care from initial design to deployment.',
  },
];

export const CORE_COURSEWORK = [
  'Data Structures & Algorithms',
  'Cryptography & Network Security',
  'Database Management (DBMS)',
  'Operating Systems',
  'Computer Networks',
  'Object-Oriented Programming',
];

export const ESSAYS: EssayItem[] = [
  {
    id: 'why-combine-crypto-and-steg',
    title: 'Why I Combined Cryptography with Steganography',
    date: 'February 2026',
    readTime: '3 min read',
    topic: 'Security',
    excerpt:
      'Lessons from layering AES encryption ahead of pixel-level LSB embedding in PNG images.',
    paragraphs: [
      'When I started studying network security, encryption and steganography were taught as separate techniques. Encryption hides the meaning of a message; steganography hides the fact that a message exists.',
      'Combining both taught me why file formats matter so much. Saving a modified image as a JPEG destroys subtle Least Significant Bit changes due to lossy compression, so enforcing lossless PNG output was essential for reliable extraction.',
      'Working through wrong-password edge cases and payload delimiters showed me how careful validation makes small security tools far more dependable.',
    ],
  },
  {
    id: 'what-building-url-analyzer-taught-me',
    title: 'Lessons From Building a Rule-Based URL Analyzer',
    date: 'December 2025',
    readTime: '3 min read',
    topic: 'Web Security',
    excerpt:
      'How breaking down hostnames, query strings, and phishing heuristics improved my defensive coding habits.',
    paragraphs: [
      'Building the URL Analyzer started with a simple question: what can you tell about a suspicious link without actually visiting it? Parsing scheme, subdomains, path length, and character patterns quickly catches many common tricks.',
      'Just as important was handling malformed input safely. Instead of trying to open submitted links on the server, analyzing them strictly as structured text keeps the tool safe from unintended side effects.',
      'Presenting each warning clearly in plain language—rather than showing only a single score—helps everyday users understand what to watch out for next time.',
    ],
  },
  {
    id: 'designing-petis-care',
    title: 'Structuring Petis Care for Everyday Usability',
    date: 'September 2025',
    readTime: '3 min read',
    topic: 'Web App',
    excerpt:
      'Focusing on clean layouts, mobile responsiveness, and straightforward CRUD flows.',
    paragraphs: [
      'With Petis Care, I wanted to practice building a practical application that someone would actually open on a phone while visiting a vet or checking feeding schedules.',
      'I kept the navigation minimal, separated pet profile data from individual care logs, and focused on clear form validation so missing dates or blank names never cause confusing state.',
      'That project helped connect frontend React state management with responsive CSS layout decisions I continue to use in every new build.',
    ],
  },
];
