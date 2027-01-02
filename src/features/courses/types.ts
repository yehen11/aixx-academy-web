/** Item of GET /api/courses (`data`). */
export interface Course {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  sub_title: string | null;
  is_free: boolean;
  badges: string[] | null;
  modules_count: number;
  total_mcqs_count: number;
  highlights: string[] | null;
  thumbnail_url: string | null;
  type: string | null;
}

/** GET /api/courses/{slug}/contents */
export interface CourseContents {
  course: { name: string; progress_counter: string; progress_percentage: number };
  modules: { id: number; module_index: number; title: string; questions_count: number; is_completed: boolean }[];
}

/** `data` of GET /api/courses/{slug}/curriculum */
export interface Curriculum {
  course: { name: string; duration: string | null };
  pathway: { level_name: string } | null;
  outcomes: string[] | null;
  competency_areas: { area: string; description: string }[] | null;
  boundary_statement: string | null;
  safety_boundary: string | null;
  version: string | null;
  acknowledgement: { required: boolean; acknowledged: boolean };
  modules: {
    module_index: number;
    title: string;
    study_time: string | null;
    competency_area: string | null;
    passed: boolean | null;
    best_score: number | null;
  }[];
}

export type StepName = "learn" | "check" | "scenario" | "review" | "assess";

export interface ModuleSteps {
  items: { step: StepName; completed: boolean }[];
  next_step: StepName | null;
  module_completed: boolean;
}

/** `data` of GET /api/courses/{slug}/modules/{i}/lesson */
export interface Lesson {
  title: string;
  competency_area: string | null;
  study_time: string | null;
  operational_boundary: string | null;
  objectives: string[];
  cards: { index: number; heading: string; body: string; type?: string }[];
  terminology: string[];
  /** Null without a token. */
  steps: ModuleSteps | null;
  previous_module: number | null;
  next_module: number | null;
}