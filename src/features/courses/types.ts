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
  modules: {
    module_index: number;
    title: string;
    study_time: string | null;
    competency_area: string | null;
    passed: boolean | null;
    best_score: number | null;
  }[];
}