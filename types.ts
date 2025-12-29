
export interface Keyframe {
  id: string;
  duration: number;
  type: string;
  composition: string;
  action: string;
  camera: string;
  lens: string;
  lighting: string;
  sound?: string;
}

export interface SceneBreakdown {
  subjects: string;
  environment: string;
  anchors: string;
}

export interface ThemeStory {
  theme: string;
  logline: string;
  arc: string[];
}

export interface CinematicApproach {
  progression: string;
  movement: string;
  lensExposure: string;
  lightColor: string;
}

export interface DirectorVision {
  breakdown: SceneBreakdown;
  themeStory: ThemeStory;
  approach: CinematicApproach;
  keyframes: Keyframe[];
}
