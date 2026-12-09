import './App.css'
import {Route, Routes} from 'react-router-dom'
import Home from './pages/Home'
import WorkspaceLayout from './components/WorkspaceLayout'
import {
  AdminPage,
  AuthPage,
  BookmarksPage,
  CareerDetailPage,
  CareerExplorerPage,
  CommunityPage,
  CourseDetailPage,
  CoursesPage,
  DashboardPage,
  DiscussionPage,
  NotificationsPage,
  NotFoundPage,
  ProfilePage,
  ProgressPage,
  ProjectDetailPage,
  ProjectsPage,
  RoadmapPage,
} from './pages/WorkspacePages'
import './styles/workspace.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<AuthPage mode="recovery" />} />
      <Route element={<WorkspaceLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/careers" element={<CareerExplorerPage />} />
        <Route path="/careers/:slug" element={<CareerDetailPage />} />
        <Route path="/roadmaps/:slug" element={<RoadmapPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:slug" element={<CourseDetailPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/bookmarks" element={<BookmarksPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/:slug" element={<DiscussionPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<ProfilePage settings />} />
        <Route path="/admin" element={<AdminPage section="Overview" />} />
        <Route path="/admin/users" element={<AdminPage section="Users" />} />
        <Route path="/admin/courses" element={<AdminPage section="Courses" />} />
        <Route path="/admin/career-paths" element={<AdminPage section="Career paths" />} />
        <Route path="/admin/roadmaps" element={<AdminPage section="Roadmaps" />} />
        <Route path="/admin/projects" element={<AdminPage section="Projects" />} />
        <Route path="/admin/reports" element={<AdminPage section="Reports" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
