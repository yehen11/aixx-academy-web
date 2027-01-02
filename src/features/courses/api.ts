import { learnerApi } from "@/shared/api/client";
import type { ModuleSteps, StepName } from "@/features/courses/types";

export const acknowledgeBoundary = (slug: string) =>
  learnerApi.post(`/courses/${slug}/acknowledge`, { accepted: true });

/** Never send "assess": the backend completes it when the module quiz is passed. */
export const completeStep = (slug: string, moduleIndex: string, step: Exclude<StepName, "assess">) =>
  learnerApi
    .post<{ data: ModuleSteps }>(`/courses/${slug}/modules/${moduleIndex}/steps/${step}/complete`)
    .then((r) => r.data.data);