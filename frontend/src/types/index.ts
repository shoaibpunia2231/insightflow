export enum UserRole {
  SYSTEM_ADMIN = "SYSTEM_ADMIN",
  ACCOUNT_MANAGER = "ACCOUNT_MANAGER",
  USER = "USER",
}

export enum Plan {
  FREE = "FREE",
  PRO = "PRO",
  ENTERPRISE = "ENTERPRISE",
}

export enum FileStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum FileType {
  CSV = "CSV",
  PDF = "PDF",
  DOCX = "DOCX",
  PPTX = "PPTX",
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  organizationId?: string;
  createdAt: string;
  lastActive?: string;
  status?: "active" | "suspended" | "banned";
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  memberCount: number;
}

export interface FileUpload {
  id: string;
  name: string;
  type: FileType;
  size: number;
  status: FileStatus;
  userId: string;
  organizationId: string;
  s3Key: string;
  createdAt: string;
  analysisId?: string;
}

export interface Analysis {
  id: string;
  fileId: string;
  type: string;
  results: Record<string, unknown>;
  statistics?: StatisticalSummary;
  charts?: ChartData[];
  createdAt: string;
}

export interface StatisticalSummary {
  columns: string[];
  rowCount: number;
  numericSummary: Record<string, { mean: number; median: number; std: number; min: number; max: number }>;
  correlations: Record<string, Record<string, number>>;
  missingValues: Record<string, number>;
}

export interface ChartData {
  chartType: "bar" | "line" | "pie" | "scatter" | "area";
  title: string;
  data: Record<string, unknown>[];
  xKey: string;
  yKeys: string[];
  colors?: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  createdAt: string;
}

export interface Source {
  documentName: string;
  chunkText: string;
  relevanceScore: number;
  pageNumber?: number;
}

export interface Subscription {
  id: string;
  organizationId: string;
  plan: Plan;
  status: "active" | "canceled" | "past_due" | "trialing";
  currentPeriodEnd: string;
  stripeCustomerId?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName?: string;
  action: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

export interface SystemHealth {
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  activeConnections: number;
  queueLength: number;
  uptime: number;
  storageUsed: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalFiles: number;
  totalAnalyses: number;
  storageUsed: number;
  revenueThisMonth: number;
  aiQueries: number;
}

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}
