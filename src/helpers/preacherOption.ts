import type { IPreacher } from "../contexts/interfaces";

export function preacherOption(preacher: Pick<IPreacher, "_id" | "name">, details: string) {
  return {
    label: preacher.name,
    value: preacher._id,
    description: details.replace(/^\s*[-–—]\s*/, "").trim(),
  };
}
