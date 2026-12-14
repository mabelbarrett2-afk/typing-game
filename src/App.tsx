import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppShell } from './components/AppShell';
import {
  HomePage,
  LanguageSelectionPage,
  WelcomeSetupPage,
} from './pages/LandingPages';
import {
  DashboardPage,
  LessonOverviewPage,
  LessonsLibraryPage,
} from './pages/DashboardPages';
import {
  ActiveTestPage,
  PracticeWorkspacePage,
  TestResultsPage,
  TestSetupPage,
} from './pages/TypingPages';
import {
  AchievementsPage,
  DailyGoalsPage,
  DetailedAnalyticsPage,
  HistoryPage,
  ProgressOverviewPage,
} from './pages/ProgressPages';
import {
  AboutPage,
  AccessibilitySettingsPage,
  GeneralSettingsPage,
  HelpCenterPage,
  LanguageSettingsPage,
  PrivacyDataPage,
} from './pages/SettingsInfoPages';

// Lazy-load 3D Gaming Zone & Three.js bundle so non-game routes stay fast
const GamingZoneHubPage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.GamingZoneHubPage }))
);
const CarRacingGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.CarRacingGamePage }))
);
const SubwayRunnerGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.SubwayRunnerGamePage }))
);
const FallingWordsGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.FallingWordsGamePage }))
);
const SpaceShooterGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.SpaceShooterGamePage }))
);
const AdventureGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.AdventureGamePage }))
);
const RhythmGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.RhythmGamePage }))
);
const SixtySecondGamePage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.SixtySecondGamePage }))
);
const GameResultsPage = lazy(() =>
  import('./pages/GamingPages').then((m) => ({ default: m.GameResultsPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6 text-sm font-semibold text-[#5B657C] dark:text-[#A4AAC7]">
      Loading GlobalType Academy...
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
      <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">Page Not Found</h1>
      <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
        The route you opened is not part of GlobalType Academy.
      </p>
      <div className="flex justify-center gap-3">
        <Link
          to="/dashboard"
          className="px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
        >
          Go to Dashboard
        </Link>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
        >
          Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* Batch 1 */}
              <Route path="/" element={<HomePage />} />
              <Route path="/language" element={<LanguageSelectionPage />} />
              <Route path="/welcome" element={<WelcomeSetupPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/lessons" element={<LessonsLibraryPage />} />

              {/* Batch 2 */}
              <Route path="/lessons/:lessonId" element={<LessonOverviewPage />} />
              <Route path="/practice" element={<PracticeWorkspacePage />} />
              <Route path="/tests" element={<TestSetupPage />} />
              <Route path="/tests/active" element={<ActiveTestPage />} />
              <Route path="/tests/results" element={<TestResultsPage />} />

              {/* Batch 3 & 4 (Lazy-loaded 3D Gaming Zone) */}
              <Route path="/games" element={<GamingZoneHubPage />} />
              <Route path="/games/car-racing" element={<CarRacingGamePage />} />
              <Route path="/games/subway-runner" element={<SubwayRunnerGamePage />} />
              <Route path="/games/falling-words" element={<FallingWordsGamePage />} />
              <Route path="/games/space-shooter" element={<SpaceShooterGamePage />} />
              <Route path="/games/adventure" element={<AdventureGamePage />} />
              <Route path="/games/rhythm" element={<RhythmGamePage />} />
              <Route path="/games/60-second" element={<SixtySecondGamePage />} />
              <Route path="/games/results" element={<GameResultsPage />} />

              {/* Batch 4 & 5 */}
              <Route path="/progress" element={<ProgressOverviewPage />} />
              <Route path="/progress/analytics" element={<DetailedAnalyticsPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/daily-goals" element={<DailyGoalsPage />} />
              <Route path="/history" element={<HistoryPage />} />

              {/* Batch 6 */}
              <Route path="/settings" element={<GeneralSettingsPage />} />
              <Route path="/settings/language" element={<LanguageSettingsPage />} />
              <Route path="/settings/accessibility" element={<AccessibilitySettingsPage />} />
              <Route path="/help" element={<HelpCenterPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyDataPage />} />

              {/* Recovery */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
}
