import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoadingState } from './components/common';
import { EduImpactChatbot } from './components/common/EduImpactChatbot';
import { FilterProvider } from './context/FilterContext';
import { AppLayout } from './layouts/AppLayout';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const GlobalOverviewPage = lazy(() =>
  import('./pages/GlobalOverviewPage').then((m) => ({ default: m.GlobalOverviewPage }))
);
const EducationAccessPage = lazy(() =>
  import('./pages/EducationAccessPage').then((m) => ({ default: m.EducationAccessPage }))
);
const GenderEqualityPage = lazy(() =>
  import('./pages/GenderEqualityPage').then((m) => ({ default: m.GenderEqualityPage }))
);
const LearningQualityPage = lazy(() =>
  import('./pages/LearningQualityPage').then((m) => ({ default: m.LearningQualityPage }))
);
const RetentionAnalysisPage = lazy(() =>
  import('./pages/RetentionAnalysisPage').then((m) => ({ default: m.RetentionAnalysisPage }))
);
const PredictionsPage = lazy(() =>
  import('./pages/PredictionsPage').then((m) => ({ default: m.PredictionsPage }))
);
const WhereToActPage = lazy(() =>
  import('./pages/WhereToActPage').then((m) => ({ default: m.WhereToActPage }))
);
const RecommendationsPage = lazy(() =>
  import('./pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage }))
);
const SDG12PlannerPage = lazy(() =>
  import('./pages/SDG12PlannerPage').then((m) => ({ default: m.SDG12PlannerPage }))
);
const ReusableMaterialsPage = lazy(() =>
  import('./pages/ReusableMaterialsPage').then((m) => ({ default: m.ReusableMaterialsPage }))
);
const SustainabilityEducationPage = lazy(() =>
  import('./pages/SustainabilityEducationPage').then((m) => ({
    default: m.SustainabilityEducationPage,
  }))
);
const DataSourcesPage = lazy(() =>
  import('./pages/DataSourcesPage').then((m) => ({ default: m.DataSourcesPage }))
);
const MethodologyPage = lazy(() =>
  import('./pages/MethodologyPage').then((m) => ({ default: m.MethodologyPage }))
);

export function App() {
  return (
    <FilterProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingState message="Loading workspace view..." />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route element={<AppLayout />}>
              <Route path="/overview" element={<GlobalOverviewPage />} />
              <Route path="/education/access" element={<EducationAccessPage />} />
              <Route path="/education/gender" element={<GenderEqualityPage />} />
              <Route path="/education/learning" element={<LearningQualityPage />} />
              <Route path="/education/retention" element={<RetentionAnalysisPage />} />
              <Route path="/intelligence/predictions" element={<PredictionsPage />} />
              <Route path="/intelligence/priorities" element={<WhereToActPage />} />
              <Route path="/intelligence/recommendations" element={<RecommendationsPage />} />
              <Route path="/sustainability/resources" element={<SDG12PlannerPage />} />
              <Route path="/sustainability/materials" element={<ReusableMaterialsPage />} />
              <Route path="/sustainability/education" element={<SustainabilityEducationPage />} />
              <Route path="/info/data-sources" element={<DataSourcesPage />} />
              <Route path="/info/methodology" element={<MethodologyPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
        <EduImpactChatbot />
      </BrowserRouter>
    </FilterProvider>
  );
}

export default App;
