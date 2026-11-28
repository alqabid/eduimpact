import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FilterProvider } from './context/FilterContext';
import { AppLayout } from './layouts/AppLayout';
import { DataSourcesPage } from './pages/DataSourcesPage';
import { EducationAccessPage } from './pages/EducationAccessPage';
import { EducationPrioritiesPage } from './pages/EducationPrioritiesPage';
import { GenderEqualityPage } from './pages/GenderEqualityPage';
import { GlobalOverviewPage } from './pages/GlobalOverviewPage';
import { LearningQualityPage } from './pages/LearningQualityPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { PredictionsPage } from './pages/PredictionsPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ResourceAllocationPage } from './pages/ResourceAllocationPage';
import { RetentionAnalysisPage } from './pages/RetentionAnalysisPage';
import { ReusableMaterialsPage } from './pages/ReusableMaterialsPage';
import { SustainabilityEducationPage } from './pages/SustainabilityEducationPage';

export function App() {
  return (
    <FilterProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<GlobalOverviewPage />} />
            <Route path="/education/access" element={<EducationAccessPage />} />
            <Route path="/education/gender" element={<GenderEqualityPage />} />
            <Route path="/education/learning" element={<LearningQualityPage />} />
            <Route path="/education/retention" element={<RetentionAnalysisPage />} />
            <Route path="/intelligence/predictions" element={<PredictionsPage />} />
            <Route path="/intelligence/priorities" element={<EducationPrioritiesPage />} />
            <Route path="/intelligence/recommendations" element={<RecommendationsPage />} />
            <Route path="/sustainability/resources" element={<ResourceAllocationPage />} />
            <Route path="/sustainability/materials" element={<ReusableMaterialsPage />} />
            <Route path="/sustainability/education" element={<SustainabilityEducationPage />} />
            <Route path="/info/data-sources" element={<DataSourcesPage />} />
            <Route path="/info/methodology" element={<MethodologyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FilterProvider>
  );
}

export default App;
