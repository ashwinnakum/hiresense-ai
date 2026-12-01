import { addDays, addHours, setHours, setMinutes, startOfDay, subDays } from "date-fns"
import type {
  AppData,
  Application,
  Candidate,
  Interview,
  InterviewType,
  Job,
  Source,
  Stage,
} from "@/types"

/** Small deterministic PRNG so demo data is the same on every reset. */
function createRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const JOBS: Omit<Job, "id" | "createdAt">[] = [
  {
    title: "Senior Frontend Developer",
    department: "Engineering",
    location: "Ahmedabad",
    type: "full-time",
    expMin: 4,
    expMax: 8,
    salaryMin: 1400000,
    salaryMax: 2200000,
    requiredSkills: ["React", "TypeScript", "JavaScript", "CSS"],
    niceToHaveSkills: ["Next.js", "Tailwind CSS", "Jest"],
    description:
      "Own the UI of our hiring products. Build fast, accessible React interfaces and mentor two junior developers.",
    status: "open",
  },
  {
    title: "Backend Developer (Node.js)",
    department: "Engineering",
    location: "Remote",
    type: "remote",
    expMin: 2,
    expMax: 5,
    salaryMin: 900000,
    salaryMax: 1600000,
    requiredSkills: ["Node.js", "Express", "PostgreSQL", "REST API"],
    niceToHaveSkills: ["Docker", "Redis", "AWS"],
    description:
      "Design and build the APIs that power our web and mobile apps. Care about clean data models and good tests.",
    status: "open",
  },
  {
    title: "Flutter Developer",
    department: "Mobile",
    location: "Surat",
    type: "full-time",
    expMin: 2,
    expMax: 5,
    salaryMin: 800000,
    salaryMax: 1400000,
    requiredSkills: ["Flutter", "Dart", "Firebase"],
    niceToHaveSkills: ["Android", "iOS", "REST API"],
    description:
      "Build and ship our candidate mobile app on Android and iOS, from UI to store release.",
    status: "open",
  },
  {
    title: "UI/UX Designer",
    department: "Design",
    location: "Pune",
    type: "full-time",
    expMin: 2,
    expMax: 6,
    salaryMin: 800000,
    salaryMax: 1500000,
    requiredSkills: ["Figma", "Prototyping", "User Research", "Wireframing"],
    niceToHaveSkills: ["Design Systems", "Accessibility"],
    description:
      "Shape the recruiter experience end to end: research, flows, high-fidelity design and our design system.",
    status: "open",
  },
  {
    title: "QA Engineer",
    department: "Engineering",
    location: "Ahmedabad",
    type: "full-time",
    expMin: 1,
    expMax: 4,
    salaryMin: 500000,
    salaryMax: 900000,
    requiredSkills: ["Manual Testing", "Automation Testing", "Selenium", "API Testing"],
    niceToHaveSkills: ["Postman", "JIRA", "Playwright"],
    description:
      "Own release quality: write test plans, automate the critical paths and keep regressions out of production.",
    status: "open",
  },
  {
    title: "DevOps Engineer",
    department: "Infrastructure",
    location: "Bengaluru",
    type: "full-time",
    expMin: 3,
    expMax: 7,
    salaryMin: 1500000,
    salaryMax: 2500000,
    requiredSkills: ["AWS", "Docker", "Kubernetes", "CI/CD"],
    niceToHaveSkills: ["Terraform", "Linux", "Monitoring"],
    description:
      "Run our cloud platform. Automate deployments, improve reliability and keep costs under control.",
    status: "paused",
  },
  {
    title: "Data Analyst",
    department: "Analytics",
    location: "Remote",
    type: "remote",
    expMin: 1,
    expMax: 4,
    salaryMin: 600000,
    salaryMax: 1100000,
    requiredSkills: ["SQL", "Excel", "Power BI", "Statistics"],
    niceToHaveSkills: ["Python", "Pandas", "Tableau"],
    description:
      "Turn hiring data into decisions: dashboards for time-to-hire, source quality and funnel health.",
    status: "open",
  },
  {
    title: "HR Executive",
    department: "People",
    location: "Surat",
    type: "full-time",
    expMin: 1,
    expMax: 3,
    salaryMin: 350000,
    salaryMax: 600000,
    requiredSkills: ["Recruitment", "Onboarding", "Communication"],
    niceToHaveSkills: ["HRMS", "Payroll", "Employee Engagement"],
    description:
      "Run end-to-end hiring for non-tech roles and make every new joiner's first week great.",
    status: "closed",
  },
]

/** Candidate profiles per job family: title + skill pool to sample from. */
const PROFILES = [
  { title: "Frontend Developer", pool: ["React", "TypeScript", "JavaScript", "CSS", "HTML", "Next.js", "Tailwind CSS", "Redux", "Jest", "Vite", "Git"] },
  { title: "Backend Developer", pool: ["Node.js", "Express", "PostgreSQL", "REST API", "MongoDB", "Docker", "Redis", "AWS", "TypeScript", "Git", "GraphQL"] },
  { title: "Flutter Developer", pool: ["Flutter", "Dart", "Firebase", "Android", "iOS", "REST API", "Git", "Kotlin"] },
  { title: "Product Designer", pool: ["Figma", "Prototyping", "User Research", "Wireframing", "Design Systems", "Adobe XD", "Accessibility", "Illustrator"] },
  { title: "QA Engineer", pool: ["Manual Testing", "Automation Testing", "Selenium", "API Testing", "Postman", "JIRA", "Playwright", "Test Planning"] },
  { title: "DevOps Engineer", pool: ["AWS", "Docker", "Kubernetes", "CI/CD", "Terraform", "Linux", "Monitoring", "Jenkins", "GitHub Actions"] },
  { title: "Data Analyst", pool: ["SQL", "Excel", "Power BI", "Statistics", "Python", "Pandas", "Tableau", "Data Visualization"] },
  { title: "HR Associate", pool: ["Recruitment", "Onboarding", "Communication", "HRMS", "Payroll", "Employee Engagement"] },
]

const NAMES = [
  "Aarav Mehta", "Diya Patel", "Rohan Shah", "Ananya Iyer", "Vivaan Desai", "Isha Joshi",
  "Kabir Malhotra", "Meera Nair", "Arjun Reddy", "Sneha Kulkarni", "Aditya Rao", "Priyanka Bhatt",
  "Karan Chauhan", "Nisha Agarwal", "Yash Trivedi", "Pooja Menon", "Rahul Verma", "Kavya Pillai",
  "Harsh Parmar", "Riya Sharma", "Dev Choudhary", "Tanvi Gupta", "Nikhil Jain", "Aisha Khan",
  "Siddharth Bose", "Neha Pandya", "Manav Solanki", "Shruti Deshpande", "Varun Kapoor", "Anjali Mishra",
  "Pranav Hegde", "Zoya Siddiqui", "Jay Vyas", "Ritika Saxena", "Omkar Patil", "Fatima Shaikh",
  "Kunal Thakkar", "Simran Kaur", "Abhishek Dubey", "Lavanya Krishnan",
]

export const CITIES = ["Ahmedabad", "Surat", "Pune", "Bengaluru", "Mumbai", "Vadodara", "Hyderabad"]
const SOURCES: Source[] = ["linkedin", "naukri", "referral", "website", "linkedin", "naukri"]
export const AVATAR_COLORS = ["#1d8373", "#2e75b5", "#ae5775", "#b45309", "#6b5bb5", "#3f7d4a", "#9a4f2e"]
const INTERVIEWERS = ["Priya Shah", "Rakesh Iyer", "Neha Kapadia", "Amit Desai"]

/** Stage mix for applications, weighted so the funnel looks realistic. */
const STAGE_POOL: Stage[] = [
  "applied", "applied", "applied", "applied", "applied",
  "screening", "screening", "screening", "screening",
  "interview", "interview", "interview",
  "offer", "offer",
  "hired",
  "rejected", "rejected",
]
const STAGE_ORDER: Stage[] = ["applied", "screening", "interview", "offer", "hired"]
const STAGE_TEXT: Record<Stage, string> = {
  applied: "Applied",
  screening: "Moved to Screening",
  interview: "Moved to Interview",
  offer: "Offer sent",
  hired: "Hired",
  rejected: "Rejected",
}

function resumeFor(c: Omit<Candidate, "resumeText">, rand: () => number): string {
  const startYear = new Date().getFullYear() - Math.max(1, Math.round(c.experienceYears))
  const companies = ["Infosys", "TCS", "Zoho", "Freshworks", "a Surat-based startup", "Wipro", "Simform", "Razorpay"]
  const company = companies[Math.floor(rand() * companies.length)]
  return [
    c.name,
    `${c.title} · ${c.location}`,
    `${c.email} | ${c.phone}`,
    "",
    "SUMMARY",
    `${c.title} with ${c.experienceYears} years of experience. Comfortable with ${c.skills.slice(0, 3).join(", ")}.`,
    "",
    "EXPERIENCE",
    `${c.title}, ${company} (${startYear} – Present)`,
    `- Delivered features using ${c.skills.slice(0, 2).join(" and ")}.`,
    `- Worked closely with product and design in an agile team.`,
    "",
    "SKILLS",
    c.skills.join(", "),
  ].join("\n")
}

/** Builds the full demo data set. Dates are relative to today so the demo never looks old. */
export function createSeedData(): AppData {
  const rand = createRandom(42)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)]
  const today = startOfDay(new Date())

  const jobs: Job[] = JOBS.map((j, i) => ({
    ...j,
    id: `job-${i + 1}`,
    createdAt: subDays(today, 10 + i * 4).toISOString(),
  }))

  const candidates: Candidate[] = NAMES.map((name, i) => {
    const profileIndex = i % PROFILES.length
    const profile = PROFILES[profileIndex]
    // Some candidates are strong (most of the pool), some are weak.
    const skillCount = 3 + Math.floor(rand() * (profile.pool.length - 2))
    const shuffled = [...profile.pool].sort(() => rand() - 0.5)
    const skills = shuffled.slice(0, skillCount)
    if (rand() > 0.7) skills.push("Git")
    const [first, last] = name.toLowerCase().split(" ")
    const experienceYears = Math.round((0.5 + rand() * 9) * 2) / 2
    const base = {
      id: `cand-${i + 1}`,
      name,
      email: `${first}.${last}@${pick(["gmail.com", "outlook.com", "yahoo.in"])}`,
      phone: `+91 9${Math.floor(100000000 + rand() * 899999999)}`.replace(/(\+91 \d{5})(\d{5})/, "$1 $2"),
      title: profile.title,
      location: pick(CITIES),
      openToRelocate: rand() > 0.5,
      experienceYears,
      skills: [...new Set(skills)],
      source: pick(SOURCES),
      avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
    }
    return { ...base, resumeText: resumeFor(base, rand) }
  })

  const applications: Application[] = []
  candidates.forEach((c, i) => {
    const jobIndex = i % PROFILES.length
    const jobIds = [jobs[jobIndex].id]
    // About one in three candidates also applied to a second job.
    if (rand() > 0.68) jobIds.push(jobs[(jobIndex + 1 + Math.floor(rand() * 3)) % jobs.length].id)

    for (const jobId of jobIds) {
      const stage = pick(STAGE_POOL)
      const appliedAt = subDays(today, 1 + Math.floor(rand() * 28))
      const timeline = [{ at: appliedAt.toISOString(), text: "Applied" }]
      let last = appliedAt
      const reached = stage === "rejected" ? STAGE_ORDER.slice(1, 1 + Math.floor(rand() * 2)) : STAGE_ORDER.slice(1, STAGE_ORDER.indexOf(stage) + 1)
      for (const s of reached) {
        last = addHours(last, 24 + Math.floor(rand() * 72))
        if (last > new Date()) last = new Date()
        timeline.push({ at: last.toISOString(), text: STAGE_TEXT[s] })
      }
      if (stage === "rejected") {
        last = addHours(last, 24)
        if (last > new Date()) last = new Date()
        timeline.push({ at: last.toISOString(), text: STAGE_TEXT.rejected })
      }
      applications.push({
        id: `app-${applications.length + 1}`,
        candidateId: c.id,
        jobId,
        stage,
        appliedAt: appliedAt.toISOString(),
        stageChangedAt: last.toISOString(),
        timeline,
        notes: rand() > 0.75
          ? [{ id: `note-${applications.length + 1}`, at: last.toISOString(), text: pick([
              "Strong communication on the screening call.",
              "Asked for notice period details — 30 days.",
              "Portfolio looks solid, check system design depth.",
              "Expected CTC is slightly above the band.",
            ]) }]
          : [],
      })
    }
  })

  const interviews: Interview[] = []
  const types: InterviewType[] = ["video", "onsite", "phone"]
  applications
    .filter((a) => a.stage === "interview" || a.stage === "offer")
    .slice(0, 12)
    .forEach((a, i) => {
      const upcoming = a.stage === "interview"
      const day = upcoming ? addDays(today, i % 6) : subDays(today, 1 + (i % 5))
      const at = setMinutes(setHours(day, 10 + (i % 7)), i % 2 ? 30 : 0)
      interviews.push({
        id: `int-${i + 1}`,
        applicationId: a.id,
        at: at.toISOString(),
        type: types[i % types.length],
        interviewer: INTERVIEWERS[i % INTERVIEWERS.length],
        status: upcoming ? "scheduled" : "done",
      })
    })

  return { jobs, candidates, applications, interviews }
}
