import { BookOpenCheck, ClipboardCheck, GraduationCap, Landmark } from 'lucide-react';
import {
  EmptyDataState,
  ErrorState,
  InfoBanner,
  LoadingState,
  PageHeader,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';

const SDG_12_8_1_PILLARS = [
  {
    title: 'National Education Policies',
    description:
      'Degree to which Education for Sustainable Development (ESD) and Global Citizenship Education (GCED) are embedded in national education sector plans and legislation.',
    icon: <Landmark className="h-5 w-5 text-teal-700" />,
  },
  {
    title: 'School Curricula',
    description:
      'Integration of climate literacy, circular consumption, and sustainability competencies across primary and secondary subject frameworks.',
    icon: <BookOpenCheck className="h-5 w-5 text-teal-700" />,
  },
  {
    title: 'Teacher Education',
    description:
      'Coverage of sustainability pedagogy in pre-service teacher preparation and in-service professional development programs.',
    icon: <GraduationCap className="h-5 w-5 text-teal-700" />,
  },
  {
    title: 'Student Assessments',
    description:
      'Inclusion of sustainability and global citizenship learning outcomes in national standardized assessments.',
    icon: <ClipboardCheck className="h-5 w-5 text-teal-700" />,
  },
];

export function SustainabilityEducationPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getSustainabilityEducation({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Checking SDG 12.8.1 dataset status..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div>
      <PageHeader
        title="Sustainability Education (SDG 12.8.1)"
        description="Track global and national integration of Education for Sustainable Development (ESD) and Global Citizenship Education (GCED)."
        dataSourceType={data.datasetAvailable ? (meta?.dataSourceType ?? 'REPORTED') : 'UNAVAILABLE'}
      />

      <InfoBanner tone="teal" title="SDG Target 12.8">
        Target 12.8 aims to ensure that people everywhere have the relevant information and awareness for sustainable development and lifestyles in harmony with nature.
      </InfoBanner>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SDG_12_8_1_PILLARS.map((pillar) => (
          <div
            key={pillar.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50">
              {pillar.icon}
            </div>
            <h2 className="mt-3 text-sm font-semibold text-slate-900">{pillar.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {pillar.description}
            </p>
            <div className="mt-4 border-t border-slate-100 pt-2.5 text-xs font-medium text-slate-400">
              Status: {data.datasetAvailable ? 'Reported' : 'Awaiting SDG 12.8.1 Feed'}
            </div>
          </div>
        ))}
      </div>

      {!data.datasetAvailable && (
        <EmptyDataState
          title="SDG 12.8.1 Dataset Pending Backend Integration"
          description={data.availabilityMessage}
          checklist={[
            'UNESCO SDG 12.8.1 National Policy Integration Index (0.00–1.00)',
            'Curricula Integration Score by education level',
            'Teacher Education ESD Coverage Score',
            'Student Assessment ESD Inclusion Score',
          ]}
        />
      )}
    </div>
  );
}
