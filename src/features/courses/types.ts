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