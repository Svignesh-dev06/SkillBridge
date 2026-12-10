import './App.css'
import {Route, Routes} from 'react-router-dom'
import Home from './pages/Home'
import {ThemeProvider} from './components/ThemeProvider'
import {PreviewStateProvider} from './components/PreviewState'
import {WorkspaceLayout} from './components/WorkspaceLayout'
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'
import {AuthProvider} from './contexts/AuthContext'
import {RequireAdmin, RequireStudent} from './components/RouteGuards'
import {AboutPage, HelpCenterPage} from './pages/PublicPages'
import {
  AdminAnalyticsPage,
  AdminManagementPage,
  AdminOverviewPage,
  AdminSettingsPage,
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
        <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<AuthPage mode="recovery" />} />
        <Route path="/reset-password" element={<AuthPage mode="reset" />} />
        <Route element={<WorkspaceLayout />}>
          <Route path="/careers" element={<CareerExplorerPage />} />
          <Route path="/careers/:slug" element={<CareerDetailPage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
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
          <Route path="users" element={<AdminManagementPage section="users"/>}/>
          <Route path="career-paths" element={<AdminManagementPage section="career-paths"/>}/>
          <Route path="roadmaps" element={<AdminManagementPage section="roadmaps"/>}/>
          <Route path="courses" element={<AdminManagementPage section="courses"/>}/>
          <Route path="projects" element={<AdminManagementPage section="projects"/>}/>
          <Route path="community" element={<AdminManagementPage section="community"/>}/>
          <Route path="reports" element={<AdminAnalyticsPage/>}/>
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
