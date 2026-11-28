import type {
  AccessModuleResponse,
  AllocationSimulationRequest,
  AllocationSimulationResult,
  ApiResponse,
  ChatRequest,
  ChatResponse,
  Country,
  GenderModuleResponse,
  InterventionPlanRequest,
  InterventionPlanResponse,
  InterventionsOverviewResponse,
  LearningModuleResponse,
  OverviewResponse,
  PredictionRequest,
  PredictionsOverviewResponse,
  RecommendationsResponse,
  ResourcesResponse,
  RetentionModuleResponse,
  SustainabilityResponse,
} from '../types';
import { apiClient, USE_MOCK_BY_DEFAULT } from './apiClient';
import { mockApiService } from './mockApiService';

let useMockMode = USE_MOCK_BY_DEFAULT;

export function isMockApiEnabled(): boolean {
  return useMockMode;
}

export function setMockApiEnabled(enabled: boolean): void {
  useMockMode = enabled;
}

async function wrapLive<T>(promise: Promise<{ data: ApiResponse<T> | T }>): Promise<ApiResponse<T>> {
  const res = await promise;
  const payload = res.data;
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'data' in payload &&
    'meta' in payload
  ) {
    return payload as ApiResponse<T>;
  }
  return {
    data: payload as T,
    meta: {
      dataSourceType: 'REPORTED',
      sourceLabel: 'FastAPI Backend (Live)',
      generatedAt: new Date().toISOString(),
      isMock: false,
    },
  };
}

export const eduImpactApi = {
  getHealth(): Promise<{ status: string; databaseConnected: boolean }> {
    if (useMockMode) {
      return Promise.resolve({ status: 'ok', databaseConnected: false });
    }
    return apiClient.get('/health').then((r) => r.data);
  },

  getModelRegistry(): Promise<
    ApiResponse<
      {
        modelKey: string;
        modelName: string;
        status: string;
        artifactExists: boolean;
      }[]
    >
  > {
    if (useMockMode) {
      return Promise.resolve({
        data: [
          { modelKey: 'out_of_school_forecast', modelName: 'Out-of-School Forecaster', status: 'AVAILABLE', artifactExists: true },
          { modelKey: 'learning_outcome_experimental', modelName: 'Learning Outcome Predictor (Exp.)', status: 'EXPERIMENTAL', artifactExists: true },
          { modelKey: 'education_vulnerability', modelName: 'Vulnerability Scoring Index', status: 'AVAILABLE', artifactExists: true },
        ],
        meta: {
          dataSourceType: 'DEMO_SAMPLE',
          sourceLabel: 'Demo Model Registry',
          generatedAt: new Date().toISOString(),
          isMock: true,
        },
      });
    }
    return wrapLive(apiClient.get('/predictions/models'));
  },

  getCountries(): Promise<ApiResponse<Country[]>> {
    if (useMockMode) return mockApiService.getCountries();
    return wrapLive(apiClient.get('/countries'));
  },

  getOverview(params: { country?: string; year?: number }): Promise<ApiResponse<OverviewResponse>> {
    if (useMockMode) return mockApiService.getOverview(params);
    return wrapLive(apiClient.get('/overview', { params }));
  },

  getEducationAccess(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<AccessModuleResponse>> {
    if (useMockMode) return mockApiService.getAccessData(params);
    return wrapLive(apiClient.get('/education/access', { params }));
  },

  getEducationGender(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<GenderModuleResponse>> {
    if (useMockMode) return mockApiService.getGenderData(params);
    return wrapLive(apiClient.get('/education/gender', { params }));
  },

  getEducationLearning(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<LearningModuleResponse>> {
    if (useMockMode) return mockApiService.getLearningData(params);
    return wrapLive(apiClient.get('/education/learning', { params }));
  },

  getEducationRetention(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<RetentionModuleResponse>> {
    if (useMockMode) return mockApiService.getRetentionData();
    return wrapLive(apiClient.get('/education/retention', { params }));
  },

  postPrediction(req: PredictionRequest): Promise<ApiResponse<PredictionsOverviewResponse>> {
    if (useMockMode) return mockApiService.postPrediction(req);
    return wrapLive(apiClient.post('/predictions/out-of-school', req));
  },

  getRecommendations(params: {
    country?: string;
    category?: string;
  }): Promise<ApiResponse<RecommendationsResponse>> {
    if (useMockMode) return mockApiService.getRecommendations(params);
    return wrapLive(apiClient.get('/recommendations', { params }));
  },

  getResources(params: { country?: string }): Promise<ApiResponse<ResourcesResponse>> {
    if (useMockMode) return mockApiService.getResources(params);
    return wrapLive(apiClient.get('/resources', { params }));
  },

  simulateResourceAllocation(
    req: AllocationSimulationRequest
  ): Promise<ApiResponse<AllocationSimulationResult>> {
    if (useMockMode) return mockApiService.simulateAllocation(req);
    return wrapLive(apiClient.post('/resources/allocation', req));
  },

  getSustainabilityEducation(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<SustainabilityResponse>> {
    if (useMockMode) return mockApiService.getSustainabilityEducation();
    return wrapLive(apiClient.get('/sustainability', { params }));
  },

  getInterventions(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<InterventionsOverviewResponse>> {
    return wrapLive(apiClient.get('/interventions', { params }));
  },

  buildInterventionPlan(
    req: InterventionPlanRequest
  ): Promise<ApiResponse<InterventionPlanResponse>> {
    return wrapLive(apiClient.post('/interventions/plan', req));
  },

  askAssistant(req: ChatRequest): Promise<ApiResponse<ChatResponse>> {
    return wrapLive(apiClient.post('/chat', req));
  },
};
