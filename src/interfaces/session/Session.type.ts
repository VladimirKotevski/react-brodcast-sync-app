export type User = {
  userId: string;
  username: string;
  lastActive: number;
  typing?: boolean;
  isConnected?: boolean;
};

export type Message = {
  id: string;
  userId: string;
  username: string;
  text: string;
  timestamp: number;
  expiresAt?: number;
};

export type Counter = {
  value: number;
  updatedBy: string;
  updatedAt: number;
};