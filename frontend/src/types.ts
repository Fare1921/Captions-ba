export type Role = "viewer" | "volunteer";
export type Lang = "bs" | "en";

export type User = {
  id: number;
  name: string;
  role: Role;
  createdAt: string;
};

export type RequestStatus = "open" | "in_progress" | "done";
export type Category = "lecture" | "news" | "youtube";

export type CaptionRequest = {
  id: number;
  title: string;
  videoUrl: string;
  language: string;
  category: Category;
  status: RequestStatus;
  note: string | null;
  createdAt: string;
  requesterId: number;
  requester: User;
};
