export type User = {
  id: string;
  email: string;
  name: string;
  picture: string | null;
  email_verified: boolean;
  has_password: boolean;
  default_workspace_id?: string | null;
};

export type Workspace = {
  id: string;
  name: string;
  is_default?: boolean;
  created_at: string;
};

export type FileStatus =
  | "pending_upload"
  | "processing"
  | "ready"
  | "failed"
  | "cancelled";

export type FileSourceType = "upload" | "google_sheet";

export type FileSyncStatus = "idle" | "syncing" | "failed";

export type FileItem = {
  id: string;
  workspace_id: string;
  filename: string;
  file_type: string;
  size_bytes: number | null;
  status: FileStatus;
  uploaded_at: string;
  error: string | null;
  row_count: number | null;
  page_count: number | null;
  pages_done: number | null;
  pages_total: number | null;
  source_url?: string | null;
  source_type?: FileSourceType | null;
  last_synced_at?: string | null;
  sync_status?: FileSyncStatus | null;
  sync_error?: string | null;
  warning?: string | null;
  replacing?: boolean;
};

export type ImportableFileItem = FileItem & {
  workspace_name: string;
};

export type Chat = {
  id: string;
  workspace_id: string;
  title: string;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  chat_id: string;
  role: "user" | "assistant";
  content: string;
  investigation_id: string | null;
  chart_ids: string[];
  report_id: string | null;
  csv_file_ids: string[];
  files_used: string[];
  follow_up_questions: string[];
  dashboard_ids?: string[];
  reply_to?: string | null;
  version?: number;
  retry_of?: string | null;
  retry_mode?: RetryMode | null;
  feedback?: MessageFeedback | null;
  created_at: string;
};

export type ExampleChatFile = {
  id: string;
  filename: string;
  file_type?: string;
};

export type ExampleChatChart = {
  id: string;
  title: string;
  url: string;
};

export type ExampleChatReport = {
  id: string;
  title: string;
  format?: string;
  url?: string | null;
};

export type ExampleChatResponse = {
  title?: string;
  description?: string;
  messages: ChatMessage[];
  charts?: ExampleChatChart[];
  reports?: ExampleChatReport[];
  files?: ExampleChatFile[];
};

export type FileViewKind = "table" | "pdf" | "text";

export type FileViewInfo = {
  id: string;
  filename: string;
  file_type: string;
  kind: FileViewKind;
  size_bytes: number | null;
  url: string | null;
  raw: boolean;
  sheets: { name: string; rows: number | null; columns: number | null }[];
};

export type FileTablePage = {
  sheet: string | null;
  columns: string[];
  rows: string[][];
  offset: number;
  limit: number;
  total_rows: number | null;
  has_more: boolean;
  truncated_columns: boolean;
};

export type FileTextChunk = {
  text: string;
  offset: number;
  next_offset: number | null;
  total_bytes: number;
};

export type RetryMode = "regenerate" | "think_harder" | "show_reasoning" | "more_detail" | "more_concise" | "simpler";

export type FeedbackRating = "like" | "dislike";

export type MessageFeedback = {
  rating: FeedbackRating | null;
  reasons: string[];
  comment: string | null;
  updated_at: string;
};

export type RetryMessageResult = {
  investigation_id: string | null;
  message_id: string;
  limited: boolean;
  limit_message: string | null;
};

export type InvestigationEvent = {
  type: string;
  message: string;
  data?: Record<string, unknown>;
  at: string;
};

export type PendingQuestion = {
  question_id: string;
  question: string;
  options: string[];
  asked_by: string;
};

export type UsageInfo = {
  credits_granted_usd: number;
  credits_used_usd: number;
  credits_remaining_usd: number;
  credit_markup_multiplier: number;
  llm_cost_usd: number;
  billed_llm_cost_usd: number;
  deliverable_cost_usd: number;
  report_cost_usd: number;
  csv_cost_usd: number;
  dashboard_cost_usd: number;
  messages_sent: number;
  messages_limit: number;
  charts_created: number;
  charts_limit: number;
  reports_created: number;
  reports_limit: number;
  csvs_created: number;
  dashboards_created: number;
  total_prompt_tokens: number;
  total_completion_tokens: number;
  total_tokens: number;
  total_cost_usd: number;
};

export type ChartDetail = {
  id: string;
  workspace_id: string;
  message_id: string;
  title: string;
  url: string;
  created_at: string;
};

export type ReportDetail = {
  id: string;
  workspace_id: string;
  message_id: string;
  title: string;
  status: string;
  format: "markdown" | "csv" | "html";
  url: string | null;
  error: string | null;
  created_at: string;
};

export type DashboardSource = "parquet" | "postgresql" | "mongodb";

export type TimeWindowUnit = "day" | "week" | "month" | "quarter" | "year";

export type DashboardTimeWindow = {
  column: string;
  last: number;
  unit: TimeWindowUnit;
};

export type DashboardTheme = {
  mode: "light" | "dark";
  palette: "default";
  show_legend: boolean;
  show_grid: boolean;
};

export type LiveChartType = "bar" | "stacked_bar" | "line" | "area" | "pie" | "metric" | "table";

export type LiveChartConfig = {
  chart_id: string;
  title: string;
  description: string | null;
  chart_type: LiveChartType | string;
  x_column: string | null;
  value_columns: string[];
  series_column: string | null;
  aggregation: string | null;
  axis: { x_label?: string | null; y_label?: string | null; format?: "number" | "currency" | "percent" };
  labels: Record<string, string>;
  query?: Record<string, unknown> | null;
  validated_at?: string | null;
};

export type DashboardChartRef = { id: string; title: string; url: string };

export type DashboardSummary = {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  source: DashboardSource;
  database: string | null;
  tables: string[] | null;
  time_window: DashboardTimeWindow | null;
  time_window_label: string | null;
  theme: DashboardTheme;
  chart_ids: string[];
  chart_count: number;
  created_at: string;
  created_by: string | null;
  updated_at: string | null;
  real_time: boolean;
  file_ids: string[];
  last_refreshed_at: string | null;
};

export type DashboardDetail = DashboardSummary & {
  charts: DashboardChartRef[];
  live_charts: LiveChartConfig[];
  connection: { id: string; name: string; db_type: string; status: string } | null;
};

export type LiveChartData = {
  chart_id: string;
  columns: string[];
  rows: Record<string, unknown>[];
  truncated: boolean;
  error: string | null;
};

export type LiveDashboardData = {
  status: "ok" | "credentials_expired" | "connection_missing" | "error";
  message: string | null;
  generated_at: string;
  window: { start: string; end: string; label: string | null } | null;
  charts: LiveChartData[];
};

export type DashboardShare = {
  id: string;
  dashboard_id: string;
  shared_to: string[];
  shared_at: string;
  valid_upto: string;
  revoked_at: string | null;
  active: boolean;
  path: string;
};

export type SharedDashboard = {
  share_id: string;
  dashboard_id: string;
  name: string;
  description: string | null;
  source: DashboardSource;
  time_window: DashboardTimeWindow | null;
  time_window_label: string | null;
  theme: DashboardTheme;
  charts: DashboardChartRef[];
  live_charts: LiveChartConfig[];
  shared_by: { name: string; email: string };
  shared_at: string;
  valid_upto: string;
  is_owner: boolean;
};

export type DatabaseType = "mongodb" | "postgresql";

export type RememberOption = "always" | "30d" | "7d" | "never";

export type DatabaseConnectionStatus = "connected" | "failed" | "expired";

export type DatabaseSchemaField = {
  name: string;
  type: string;
  nullable?: boolean;
  primary_key?: boolean;
  presence?: number;
};

export type DatabaseForeignKey = {
  columns: string[];
  references: string;
  referenced_columns: string[];
};

export type DatabaseSchemaObject = {
  schema: string | null;
  name: string;
  kind: string;
  row_count: number | null;
  sampled?: number;
  fields: DatabaseSchemaField[];
  foreign_keys: DatabaseForeignKey[];
};

export type DatabaseSchema = {
  database: string | null;
  server_version: string | null;
  objects: DatabaseSchemaObject[];
  truncated: boolean;
};

export type DatabaseConnection = {
  id: string;
  workspace_id: string;
  name: string;
  db_type: DatabaseType;
  display_uri: string;
  host: string;
  database: string | null;
  remember: RememberOption;
  expires_at: string | null;
  status: DatabaseConnectionStatus;
  warnings: string[];
  last_error: string | null;
  object_count: number;
  schema_refreshed_at: string | null;
  created_by: string;
  created_at: string;
};

export type DatabaseConnectionDetail = DatabaseConnection & {
  schema: DatabaseSchema;
};

export type ImportableDatabaseConnection = DatabaseConnection & {
  workspace_name: string;
};

export type DatabaseTestResult = {
  ok: boolean;
  db_type: DatabaseType;
  display_uri: string | null;
  host: string | null;
  database: string | null;
  server_version: string | null;
  schema: DatabaseSchema | null;
  warnings: string[];
  error: string | null;
};
