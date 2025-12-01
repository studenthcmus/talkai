export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: Date;
}

export interface UserThread {
  userId: string;
  threadId: string;
  createdAt: Date;
}
