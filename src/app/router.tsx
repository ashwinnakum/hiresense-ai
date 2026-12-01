import { lazy } from "react"
import { createBrowserRouter, Navigate } from "react-router"
import { AppLayout } from "@/components/layout/AppLayout"
import { NotFoundPage } from "./NotFoundPage"

// Each page is lazy-loaded so the first load stays small.
const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage"))
const JobsPage = lazy(() => import("@/features/jobs/JobsPage"))
const JobFormPage = lazy(() => import("@/features/jobs/JobFormPage"))
const PipelinePage = lazy(() => import("@/features/pipeline/PipelinePage"))
const CandidatesPage = lazy(() => import("@/features/candidates/CandidatesPage"))
const CandidateProfilePage = lazy(() => import("@/features/candidates/CandidateProfilePage"))
const AiStudioPage = lazy(() => import("@/features/ai-studio/AiStudioPage"))
const InterviewsPage = lazy(() => import("@/features/interviews/InterviewsPage"))
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage"))

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "jobs", element: <JobsPage /> },
      { path: "jobs/new", element: <JobFormPage /> },
      { path: "jobs/:jobId/edit", element: <JobFormPage /> },
      { path: "jobs/:jobId", element: <PipelinePage /> },
      { path: "candidates", element: <CandidatesPage /> },
      { path: "candidates/:candidateId", element: <CandidateProfilePage /> },
      { path: "ai-studio", element: <AiStudioPage /> },
      { path: "interviews", element: <InterviewsPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
