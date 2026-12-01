/**
 * Skill dictionary used by the resume parser and the match engine.
 * Keys are canonical names; aliases map common spellings to them.
 */
export const SKILLS: string[] = [
  // Frontend
  "JavaScript", "TypeScript", "React", "Next.js", "Vue.js", "Angular", "Svelte",
  "Redux", "HTML", "CSS", "Tailwind CSS", "SASS", "Webpack", "Vite", "Jest",
  "Cypress", "Playwright", "Storybook", "Accessibility", "Responsive Design",
  // Backend
  "Node.js", "Express", "NestJS", "Python", "Django", "FastAPI", "Flask", "Java",
  "Spring Boot", "Go", "PHP", "Laravel", "Ruby on Rails", "C#", ".NET",
  "REST API", "GraphQL", "Microservices", "WebSockets",
  // Data stores
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase", "Elasticsearch", "SQL",
  // Mobile
  "Flutter", "Dart", "React Native", "Kotlin", "Swift", "Android", "iOS",
  // DevOps / cloud
  "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD", "Jenkins",
  "GitHub Actions", "Linux", "Nginx", "Git", "Monitoring",
  // Data
  "Excel", "Power BI", "Tableau", "Pandas", "NumPy", "Statistics",
  "Machine Learning", "Data Visualization",
  // Design
  "Figma", "Adobe XD", "Sketch", "Prototyping", "User Research", "Wireframing",
  "Design Systems", "Illustrator", "Photoshop",
  // QA
  "Manual Testing", "Automation Testing", "Selenium", "Postman", "JIRA",
  "Test Planning", "API Testing",
  // HR / business
  "Recruitment", "Onboarding", "Payroll", "HRMS", "Employee Engagement",
  "Communication", "Leadership", "Agile", "Scrum", "Stakeholder Management",
]

export const SKILL_ALIASES: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  es6: "JavaScript",
  ts: "TypeScript",
  reactjs: "React",
  "react.js": "React",
  nextjs: "Next.js",
  next: "Next.js",
  vue: "Vue.js",
  vuejs: "Vue.js",
  node: "Node.js",
  nodejs: "Node.js",
  "node js": "Node.js",
  expressjs: "Express",
  "express.js": "Express",
  tailwind: "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  scss: "SASS",
  postgres: "PostgreSQL",
  mongo: "MongoDB",
  k8s: "Kubernetes",
  "ci cd": "CI/CD",
  cicd: "CI/CD",
  rest: "REST API",
  "rest apis": "REST API",
  "restful api": "REST API",
  golang: "Go",
  "spring": "Spring Boot",
  "rn": "React Native",
  powerbi: "Power BI",
  "power-bi": "Power BI",
  ml: "Machine Learning",
  xd: "Adobe XD",
  ux: "User Research",
  a11y: "Accessibility",
  "ms excel": "Excel",
  selenium: "Selenium",
  jira: "JIRA",
  hr: "Recruitment",
  hiring: "Recruitment",
  "talent acquisition": "Recruitment",
}

const canonicalByLower = new Map<string, string>(
  SKILLS.map((s) => [s.toLowerCase(), s])
)

/** Returns the canonical skill name, or the trimmed input if unknown. */
export function normalizeSkill(raw: string): string {
  const key = raw.trim().toLowerCase()
  return canonicalByLower.get(key) ?? SKILL_ALIASES[key] ?? raw.trim()
}

/** All searchable terms (canonical + aliases), longest first so "React Native" wins over "React". */
export const SKILL_TERMS: { term: string; skill: string }[] = [
  ...SKILLS.map((s) => ({ term: s.toLowerCase(), skill: s })),
  ...Object.entries(SKILL_ALIASES).map(([term, skill]) => ({ term, skill })),
].sort((a, b) => b.term.length - a.term.length)
