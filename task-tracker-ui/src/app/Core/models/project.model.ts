export interface Project {
  id: number;
  name: string;
  description: string | null;
  ownerId: string;
  ownerName: string;
  membersCount: number;
  tasksCount: number;
  createdAt: string;
}

export interface SaveProject {
  name: string;
  description: string | null;
}

export interface Member {
  userId: string;
  fullName: string;
  email: string;
  isOwner: boolean;
}