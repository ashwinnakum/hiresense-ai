/**
 * Interview question bank used by the rule-based question generator.
 * Keys are canonical skill names from `SKILLS` (see lib/ai/skills.ts).
 */
export type QuestionLevel = "basic" | "intermediate" | "advanced"

export interface BankQuestion {
  q: string
  level: QuestionLevel
}

export const QUESTION_BANK: Record<string, BankQuestion[]> = {
  // Frontend
  JavaScript: [
    { q: "Explain the event loop. In what order do a setTimeout callback, a resolved Promise and a synchronous log run?", level: "intermediate" },
    { q: "What is a closure? Give a real bug you have seen (or could see) that closures cause inside a loop.", level: "basic" },
    { q: "How do `==` and `===` differ, and when would you deliberately use `Object.is`?", level: "basic" },
    { q: "How would you debounce a search input without a library? Walk through the code.", level: "intermediate" },
  ],
  TypeScript: [
    { q: "When would you choose `unknown` over `any`, and how do you narrow an `unknown` value safely?", level: "basic" },
    { q: "Explain discriminated unions and show how they make a reducer's action handling type-safe.", level: "intermediate" },
    { q: "Write a generic `pick<T, K extends keyof T>` function signature and explain each part.", level: "intermediate" },
    { q: "What do `Partial`, `Pick`, `Omit` and `Record` do? When have you used a mapped type of your own?", level: "basic" },
  ],
  React: [
    { q: "Why does React need a stable `key` on list items? What breaks if you use the array index?", level: "basic" },
    { q: "When is `useMemo` or `useCallback` worth it, and when is it just noise?", level: "intermediate" },
    { q: "How would you share state between two distant components without prop drilling? Compare Context with an external store.", level: "intermediate" },
    { q: "A component re-renders 20 times when you type one character. How do you find and fix the cause?", level: "advanced" },
  ],
  "Next.js": [
    { q: "Explain the difference between Server Components and Client Components in the App Router.", level: "intermediate" },
    { q: "When would you use static generation, server rendering or incremental revalidation for a page?", level: "intermediate" },
    { q: "How do you handle data fetching and caching for a page that shows user-specific data?", level: "advanced" },
  ],
  HTML: [
    { q: "Why does semantic HTML matter? Replace a `div` soup navigation bar with the right elements.", level: "basic" },
    { q: "What is the difference between `button` and `a`, and when is each one correct?", level: "basic" },
    { q: "How do `defer` and `async` change the way a script loads and runs?", level: "intermediate" },
  ],
  CSS: [
    { q: "Explain specificity. Why does a style not apply even though the selector matches?", level: "basic" },
    { q: "When do you reach for Flexbox and when for Grid? Build a responsive card grid without media queries.", level: "intermediate" },
    { q: "What creates a new stacking context, and how would you debug a z-index that does not work?", level: "advanced" },
    { q: "How would you set up light and dark themes using CSS custom properties?", level: "intermediate" },
  ],
  "Tailwind CSS": [
    { q: "How do you keep long Tailwind class lists readable and avoid conflicting utilities?", level: "intermediate" },
    { q: "How would you add a brand colour and a dark-mode variant to a Tailwind theme?", level: "basic" },
    { q: "What are the trade-offs of utility-first CSS compared with CSS modules?", level: "intermediate" },
  ],
  Jest: [
    { q: "What is the difference between a mock, a stub and a spy? When do you use `jest.fn()`?", level: "basic" },
    { q: "How do you test a function that calls `fetch` without hitting the network?", level: "intermediate" },
    { q: "What makes a test flaky, and how have you fixed one?", level: "intermediate" },
  ],
  Accessibility: [
    { q: "How would you make a custom dropdown accessible for keyboard and screen-reader users?", level: "intermediate" },
    { q: "What does WCAG 4.5:1 contrast mean, and how do you check it during development?", level: "basic" },
    { q: "When should you use ARIA attributes, and when do they make things worse?", level: "intermediate" },
  ],

  // Backend
  "Node.js": [
    { q: "Node.js is single-threaded. How does it handle thousands of concurrent requests?", level: "intermediate" },
    { q: "What blocks the event loop? How would you move a CPU-heavy task off the main thread?", level: "advanced" },
    { q: "How do you handle errors in async/await code so an unhandled rejection never crashes the server?", level: "intermediate" },
    { q: "How do you manage environment config and secrets in a Node.js service?", level: "basic" },
  ],
  Express: [
    { q: "Explain the middleware chain. What happens if a middleware never calls `next()`?", level: "basic" },
    { q: "How would you write one central error handler for an Express API?", level: "intermediate" },
    { q: "How do you validate request bodies and return consistent 400 errors?", level: "intermediate" },
  ],
  Python: [
    { q: "What is the difference between a list and a tuple, and when does it matter?", level: "basic" },
    { q: "Explain list comprehensions and generators. When would you use a generator instead?", level: "intermediate" },
    { q: "How do virtual environments work, and how do you pin dependencies for a project?", level: "basic" },
  ],
  "REST API": [
    { q: "Design the endpoints for a jobs-and-candidates API. Which HTTP methods and status codes would you use?", level: "intermediate" },
    { q: "What does idempotent mean? Which HTTP methods are idempotent and why does it matter for retries?", level: "intermediate" },
    { q: "How would you add pagination, filtering and sorting to a list endpoint?", level: "basic" },
    { q: "How do you version a public API without breaking existing clients?", level: "advanced" },
  ],
  GraphQL: [
    { q: "What problem does GraphQL solve compared with REST, and what new problems does it add?", level: "intermediate" },
    { q: "What is the N+1 problem in GraphQL resolvers, and how does a DataLoader fix it?", level: "advanced" },
    { q: "How do you handle authentication and authorisation in a GraphQL API?", level: "intermediate" },
  ],

  // Data stores
  PostgreSQL: [
    { q: "When would you add an index, and how do you confirm with `EXPLAIN ANALYZE` that it is used?", level: "intermediate" },
    { q: "Explain transactions and isolation levels. What anomaly does READ COMMITTED allow?", level: "advanced" },
    { q: "How would you model a many-to-many relationship between candidates and jobs?", level: "basic" },
    { q: "When would you use a JSONB column instead of normal columns?", level: "intermediate" },
  ],
  SQL: [
    { q: "Explain the difference between INNER, LEFT and FULL OUTER JOIN with an example.", level: "basic" },
    { q: "Write a query that finds the top 3 candidates by score for each job.", level: "advanced" },
    { q: "What is the difference between WHERE and HAVING?", level: "basic" },
    { q: "How would you find and remove duplicate rows in a table?", level: "intermediate" },
  ],
  MongoDB: [
    { q: "When would you embed documents and when would you reference them?", level: "intermediate" },
    { q: "How do indexes work in MongoDB, and how do you find a slow query?", level: "intermediate" },
    { q: "What does the aggregation pipeline do? Write one that counts candidates per stage.", level: "advanced" },
  ],
  Redis: [
    { q: "What would you cache in Redis, and how do you keep the cache from serving stale data?", level: "intermediate" },
    { q: "How would you build a simple rate limiter with Redis?", level: "advanced" },
    { q: "What persistence options does Redis have, and what is the risk of each?", level: "intermediate" },
  ],
  Firebase: [
    { q: "How do Firestore security rules work? Write a rule so users can only read their own documents.", level: "intermediate" },
    { q: "How would you structure Firestore data for a chat app to keep reads cheap?", level: "advanced" },
    { q: "What is the difference between Firestore and the Realtime Database?", level: "basic" },
  ],

  // Mobile
  Flutter: [
    { q: "Explain the difference between StatelessWidget and StatefulWidget, and where state should live.", level: "basic" },
    { q: "How does Flutter's widget, element and render tree work together during a rebuild?", level: "advanced" },
    { q: "Which state management approach have you used (Bloc, Provider, Riverpod, GetX)? Why that one?", level: "intermediate" },
    { q: "A list screen janks while scrolling. How do you profile and fix it?", level: "advanced" },
  ],
  Dart: [
    { q: "What is the difference between `final` and `const` in Dart?", level: "basic" },
    { q: "Explain Futures, async/await and Streams. When would you use a Stream?", level: "intermediate" },
    { q: "How does sound null safety work, and when is the `!` operator a code smell?", level: "intermediate" },
    { q: "What are isolates and when would you use one?", level: "advanced" },
  ],
  Android: [
    { q: "Explain the Activity lifecycle. What happens on screen rotation?", level: "basic" },
    { q: "How do you handle runtime permissions on Android 13 and newer?", level: "intermediate" },
    { q: "What is the difference between a debug and a release build, and how is a release build signed?", level: "intermediate" },
  ],
  iOS: [
    { q: "Explain the app lifecycle states on iOS. What should you do when the app goes to the background?", level: "basic" },
    { q: "What are provisioning profiles and certificates, and why does a build fail to install on a device?", level: "intermediate" },
    { q: "How do you request and handle permissions such as camera or notifications on iOS?", level: "intermediate" },
  ],

  // DevOps / cloud
  AWS: [
    { q: "Which AWS services would you use to host a web app with a database and file uploads? Why?", level: "intermediate" },
    { q: "What is an IAM role, and why is it safer than access keys in code?", level: "basic" },
    { q: "How would you make a service highly available across availability zones?", level: "advanced" },
    { q: "How do you keep an eye on AWS costs and stop a surprise bill?", level: "intermediate" },
  ],
  Docker: [
    { q: "What is the difference between an image and a container?", level: "basic" },
    { q: "How do you keep a Docker image small? Explain multi-stage builds.", level: "intermediate" },
    { q: "How do containers talk to each other in Docker Compose?", level: "basic" },
    { q: "Why should a container not run as root, and how do you change it?", level: "advanced" },
  ],
  Kubernetes: [
    { q: "Explain Pods, Deployments and Services and how a request reaches a Pod.", level: "basic" },
    { q: "What is the difference between liveness and readiness probes?", level: "intermediate" },
    { q: "How does a rolling update work, and how do you roll back a bad release?", level: "intermediate" },
    { q: "How would you debug a Pod stuck in CrashLoopBackOff?", level: "advanced" },
  ],
  "CI/CD": [
    { q: "Describe a CI/CD pipeline you built. Which stages run on every pull request?", level: "intermediate" },
    { q: "How do you manage secrets in a pipeline without leaking them into logs?", level: "intermediate" },
    { q: "What is the difference between continuous delivery and continuous deployment?", level: "basic" },
    { q: "How would you set up blue-green or canary deployments?", level: "advanced" },
  ],
  Terraform: [
    { q: "What is Terraform state, and why should it be stored remotely with locking?", level: "intermediate" },
    { q: "How do you structure Terraform code into modules for several environments?", level: "advanced" },
    { q: "What does `terraform plan` show you, and why review it before `apply`?", level: "basic" },
  ],
  Linux: [
    { q: "A server is slow. Which commands do you run first, and what do you look for?", level: "intermediate" },
    { q: "Explain file permissions such as `chmod 640`.", level: "basic" },
    { q: "How do you find which process is using a port and stop it safely?", level: "basic" },
  ],
  Git: [
    { q: "What is the difference between merge and rebase? When would you avoid rebasing?", level: "intermediate" },
    { q: "You committed a secret to a branch. What do you do?", level: "advanced" },
    { q: "How do you resolve a merge conflict, and how do you avoid frequent ones?", level: "basic" },
  ],

  // Data
  Excel: [
    { q: "When would you use XLOOKUP (or INDEX/MATCH) instead of VLOOKUP?", level: "basic" },
    { q: "How do you build a pivot table to summarise hires by department and month?", level: "intermediate" },
    { q: "How do you clean a messy sheet with duplicates and inconsistent dates?", level: "intermediate" },
  ],
  "Power BI": [
    { q: "What is the difference between a calculated column and a measure in DAX?", level: "intermediate" },
    { q: "How would you design a star schema for a sales dashboard?", level: "advanced" },
    { q: "How do you set up scheduled refresh and row-level security for a report?", level: "intermediate" },
  ],
  Tableau: [
    { q: "What is the difference between a dimension and a measure in Tableau?", level: "basic" },
    { q: "When would you use an LOD expression? Give an example.", level: "advanced" },
    { q: "How do you keep a dashboard fast with a large data source?", level: "intermediate" },
  ],
  Statistics: [
    { q: "Explain mean, median and mode. When is the median a better summary than the mean?", level: "basic" },
    { q: "What does a p-value tell you, and what does it NOT tell you?", level: "intermediate" },
    { q: "How would you design an A/B test for a new sign-up page and decide the sample size?", level: "advanced" },
    { q: "What is the difference between correlation and causation? Give a real example.", level: "basic" },
  ],

  // Design
  Figma: [
    { q: "How do you use components, variants and auto layout to keep a design file maintainable?", level: "intermediate" },
    { q: "How do you hand off a design to developers so nothing is lost?", level: "basic" },
    { q: "How would you set up colour and spacing tokens with Figma variables?", level: "advanced" },
  ],
  Prototyping: [
    { q: "When do you build a low-fidelity prototype and when a high-fidelity one?", level: "basic" },
    { q: "Walk through a prototype you tested with users. What changed after the test?", level: "intermediate" },
    { q: "How do you prototype complex interactions such as drag-and-drop or animations?", level: "advanced" },
  ],
  "User Research": [
    { q: "How do you plan a user interview, and how do you avoid leading questions?", level: "basic" },
    { q: "How many users do you test with, and how do you turn findings into decisions?", level: "intermediate" },
    { q: "Tell us about research that changed the direction of a product.", level: "intermediate" },
  ],
  Wireframing: [
    { q: "What should a wireframe include, and what should it leave out on purpose?", level: "basic" },
    { q: "How do you wireframe the same screen for mobile and desktop?", level: "intermediate" },
    { q: "How do you use wireframes to get early feedback from stakeholders?", level: "basic" },
  ],
  "Design Systems": [
    { q: "How would you start a design system for a product that has none?", level: "advanced" },
    { q: "How do you decide whether a one-off component should join the design system?", level: "intermediate" },
    { q: "How do you keep design tokens in sync between Figma and code?", level: "intermediate" },
  ],

  // QA
  "Manual Testing": [
    { q: "Write test cases for a login form. Include the negative and edge cases.", level: "basic" },
    { q: "What is the difference between smoke, sanity and regression testing?", level: "basic" },
    { q: "How do you write a bug report that a developer can reproduce the first time?", level: "intermediate" },
    { q: "Explain boundary value analysis and equivalence partitioning with an example.", level: "intermediate" },
  ],
  "Automation Testing": [
    { q: "Which tests would you automate first, and which would you keep manual?", level: "intermediate" },
    { q: "Explain the Page Object Model and why it helps.", level: "intermediate" },
    { q: "How do you deal with flaky automated tests in CI?", level: "advanced" },
  ],
  Selenium: [
    { q: "What is the difference between implicit, explicit and fluent waits?", level: "intermediate" },
    { q: "How do you choose a stable locator? Compare ID, CSS and XPath.", level: "basic" },
    { q: "How would you run the same Selenium suite on several browsers in parallel?", level: "advanced" },
  ],
  "API Testing": [
    { q: "Which checks do you run on an API response besides the status code?", level: "basic" },
    { q: "How do you test an endpoint that needs an auth token?", level: "intermediate" },
    { q: "How would you test pagination and rate limiting on an API?", level: "advanced" },
  ],
  Postman: [
    { q: "How do you use environments and variables in Postman?", level: "basic" },
    { q: "How do you write tests in Postman and run a collection in CI with Newman?", level: "intermediate" },
    { q: "How do you chain requests, for example login then use the token?", level: "intermediate" },
  ],
  Playwright: [
    { q: "How does Playwright's auto-waiting work, and why does it reduce flaky tests?", level: "intermediate" },
    { q: "How do you reuse a logged-in state across tests?", level: "intermediate" },
    { q: "When would you mock network calls in a Playwright test?", level: "advanced" },
  ],

  // HR / business
  Recruitment: [
    { q: "Walk us through how you source candidates for a hard-to-fill technical role.", level: "intermediate" },
    { q: "How do you write a job post that attracts the right people and filters out the wrong ones?", level: "basic" },
    { q: "Which hiring metrics do you track (time-to-hire, offer acceptance…) and how have you improved one?", level: "advanced" },
    { q: "How do you reduce bias in screening and interviews?", level: "intermediate" },
  ],
  Onboarding: [
    { q: "Describe a good first week for a new hire. What happens before day one?", level: "basic" },
    { q: "How do you measure whether onboarding is working?", level: "intermediate" },
    { q: "How would you onboard a remote employee differently from an on-site one?", level: "intermediate" },
  ],
  Payroll: [
    { q: "Which statutory deductions (PF, ESI, TDS, PT) apply in India, and how are they calculated?", level: "intermediate" },
    { q: "How do you handle a payroll error after salaries are paid?", level: "intermediate" },
    { q: "What do you check before running monthly payroll?", level: "basic" },
  ],
  "Employee Engagement": [
    { q: "How do you measure engagement, and what would you do with a low score?", level: "intermediate" },
    { q: "Describe an engagement initiative you ran. How did you know it worked?", level: "intermediate" },
    { q: "How do you spot early signs that a good employee may leave?", level: "basic" },
  ],
  Communication: [
    { q: "Tell us about a time you had to explain something complex to a non-expert.", level: "basic" },
    { q: "How do you give difficult feedback to a colleague or a candidate?", level: "intermediate" },
    { q: "How do you handle a stakeholder who keeps changing requirements?", level: "intermediate" },
  ],
  HRMS: [
    { q: "Which HRMS have you used, and which HR process did you automate with it?", level: "basic" },
    { q: "How would you move employee records from spreadsheets into a new HRMS without losing data?", level: "intermediate" },
    { q: "Which HRMS reports do you check every month, and what decisions do they drive?", level: "intermediate" },
  ],
  JIRA: [
    { q: "How do you write a JIRA bug ticket so it is easy to triage?", level: "basic" },
    { q: "How would you set up a JIRA workflow for a small QA team?", level: "intermediate" },
    { q: "How do you use JQL filters or dashboards to track release readiness?", level: "intermediate" },
  ],
  Monitoring: [
    { q: "What is the difference between metrics, logs and traces?", level: "basic" },
    { q: "How do you choose alert thresholds so the team is not flooded with noise?", level: "intermediate" },
    { q: "Define an SLO for an API and explain how you would measure it.", level: "advanced" },
  ],
  Pandas: [
    { q: "What is the difference between `loc` and `iloc`?", level: "basic" },
    { q: "How do you handle missing values in a DataFrame, and how do you choose the method?", level: "intermediate" },
    { q: "How would you speed up a slow `apply` over a large DataFrame?", level: "advanced" },
  ],
  Agile: [
    { q: "What happens in a sprint planning meeting, and who decides what goes into the sprint?", level: "basic" },
    { q: "How do you handle work that does not fit inside one sprint?", level: "intermediate" },
    { q: "What would you change in a team whose retrospectives produce no action?", level: "intermediate" },
  ],
}

/** Used when a skill has no entry in the bank. `{skill}` is replaced. */
export const GENERIC_QUESTIONS: BankQuestion[] = [
  { q: "Tell us about the most challenging project where you used {skill}. What would you do differently?", level: "intermediate" },
  { q: "How would you get productive with {skill} in your first month here?", level: "basic" },
  { q: "What are the common mistakes people make with {skill}, and how do you avoid them?", level: "intermediate" },
  { q: "How do you keep your {skill} knowledge up to date? Share something you learned recently.", level: "basic" },
]

export const BEHAVIOURAL_QUESTIONS: BankQuestion[] = [
  { q: "Tell us about a time you missed a deadline. What happened and what did you change afterwards?", level: "basic" },
  { q: "Describe a disagreement with a teammate. How did you resolve it?", level: "basic" },
  { q: "Tell us about a time you had to learn something new very quickly to finish a task.", level: "basic" },
  { q: "Describe a mistake you made at work and how you handled it.", level: "basic" },
  { q: "Tell us about feedback that was hard to hear. What did you do with it?", level: "basic" },
  { q: "Describe a time you improved a process without being asked.", level: "intermediate" },
]
