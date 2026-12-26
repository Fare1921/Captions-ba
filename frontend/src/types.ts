export type Role = "viewer" | "volunteer";
export type Lang = "bs" | "en";

// Subtitle types (Tarik)
export type Subtitle = {
  id: number;
  srtText: string;
  language: string;
  createdAt: string;
  requestId: number;
  volunteerId: number;
  volunteer?: User;
  request?: { title: string; videoUrl: string };
};

// One line of a subtitle: shown from start to end (in seconds).
export type Cue = {
  start: number;
  end: number;
  text: string;
};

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
  subtitles?: Subtitle[];
};