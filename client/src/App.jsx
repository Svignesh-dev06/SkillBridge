import './App.css'
import {Route, Routes} from 'react-router-dom'
import Home from './pages/Home'
import {ThemeProvider} from './components/ThemeProvider'
import {PreviewStateProvider} from './components/PreviewState'
import {WorkspaceLayout} from './components/WorkspaceLayout'
import PublicLayout from './layouts/PublicLayout'
import LearningLayout from './layouts/LearningLayout'
import AdminLayout from './layouts/AdminLayout'
import {AuthProvider} from './contexts/AuthContext'
import {RequireAdmin, RequireStudent} from './components/RouteGuards'
import {AboutPage, HelpCenterPage} from './pages/PublicPages'
import {
  AdminCatalogPage,
  AdminCommunityPage,
  AdminReportsPage,
  AdminAnalyticsPage,
  AdminCourseManagementPage,
  AdminOverviewPage,
  AdminSettingsPage,
  AdminUsersPage,
} from './pages/admin/AdminPages'
import {
  AuthPage,
  BookmarksPage,
  CareerDetailPage,
  CareerExplorerPage,
  CommunityPage,
  CourseDetailPage,
  CourseLearningPage,
  CoursesPage,
  DashboardPage,
  DiscussionPage,
  MyCoursesPage,
  MyRoadmapsPage,
  NotificationsPage,
  NotFoundPage,
  ProfilePage,
  ProgressPage,
  ProjectDetailPage,
  ProjectsPage,
  RoadmapsPage,
  RoadmapPage,
} from './pages/WorkspacePages'
import './styles/workspace.css'
import './styles/theme.css'
import {ProgramPage, CoursePage, ExamPage, CertificatePage} from './pages/student/AcademyPages'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PreviewStateProvider>
          <Routes>
        <Route path="/" element={<Home />} />
        <Route element={<PublicLayout/>}>
          <Route path="/about" element={<AboutPage/>}/>
          <Route path="/help" element={<HelpCenterPage/>}/>
        </Route>
        <Route element={<LearningLayout/>}>
          <Route path="/careers" element={<CareerExplorerPage />} />
          <Route path="/careers/:slug" element={<CareerDetailPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
        </Route>
        <Route path="/academy/:programId" element={<ProgramPage/>}/>
        <Route path="/academy/:programId/courses/:courseId" element={<CoursePage/>}/>
        <Route path="/academy/:programId/courses/:courseId/exam" element={<ExamPage/>}/>
        <Route path="/academy/:programId/certificate" element={<CertificatePage/>}/>
        <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<AuthPage mode="recovery" />} />
        <Route path="/reset-password" element={<AuthPage mode="reset" />} />
        <Route element={<WorkspaceLayout />}>
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route element={<RequireStudent/>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/roadmaps/:slug" element={<RoadmapPage />} />
          <Route path="/courses/:slug/learn" element={<CourseLearningPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/my-roadmaps" element={<MyRoadmapsPage/>}/>
          <Route path="/my-courses" element={<MyCoursesPage/>}/>
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/community/:slug" element={<DiscussionPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<ProfilePage settings />} />
          </Route>
        </Route>
        <Route element={<RequireAdmin/>}>
        <Route path="/admin" element={<AdminLayout/>}>
          <Route index element={<AdminOverviewPage/>}/>
          <Route path="users" element={<AdminUsersPage/>}/>
          <Route path="career-paths" element={<AdminCatalogPage resource="careers" title="Career paths"/>}/>
          <Route path="roadmaps" element={<AdminCatalogPage resource="roadmaps" title="Roadmaps"/>}/>
          <Route path="courses" element={<AdminCourseManagementPage/>}/>
          <Route path="projects" element={<AdminCatalogPage resource="projects" title="Projects"/>}/>
          <Route path="community" element={<AdminCommunityPage/>}/>
          <Route path="reports" element={<AdminReportsPage/>}/>
          <Route path="analytics" element={<AdminAnalyticsPage/>}/>
          <Route path="settings" element={<AdminSettingsPage/>}/>
        </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PreviewStateProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
