export type Role = "viewer" | "volunteer";
export type Lang = "bs" | "en";

export type User = {
  id: number;
  name: string;
  role: Role;
  createdAt: string;
};