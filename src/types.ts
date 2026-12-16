export type ModalityId = 'xray' | 'mri' | 'ct_scan';

export type XaiMethodId = 'gradcam' | 'gradcam_pp' | 'scorecam' | 'lime' | 'shap';

export type ArchitectureName = 'ResNet50' | 'DenseNet121' | 'EfficientNet-B0';

export interface ClassProbability {
  label: string;
  probability: number;
}

export interface AttentionRegion {
  xNorm: number;
  yNorm: number;
  radiusNorm: number;
  weight: number;
  regionLabel: string;
}

export interface ModelComparisonEntry {
  architecture: ArchitectureName;
  predictedClass: string;
  confidence: number;
  focusSummary: string;
  probabilities: ClassProbability[];
}

export interface AnalysisResult {
  simulated: boolean;
  simulationSource: string;
  modality: ModalityId;
  modalityLabel: string;
  predictedClass: string;
  confidence: number;
  probabilities: ClassProbability[];
  attentionRegions: AttentionRegion[];
  naturalLanguageExplanation: string;
  clinicalObservation: string;
  modelComparison: ModelComparisonEntry[];
  explanationLanguage?: string;
  disclaimer: string;
}

export interface SampleCase {
  id: string;
  title: string;
  modality: ModalityId;
  modalityLabel: string;
  imageUrl: string;
  description: string;
}

export interface ModalityMetricsSpec {
  modality: ModalityId;
  label: string;
  dataset: string;
  classes: string[];
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  aucRoc: number;
  confusionMatrix: number[][];
  rocCurve: Array<{ fpr: number; resnet: number; densenet: number; efficientnet: number }>;
}
