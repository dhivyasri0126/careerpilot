export interface CodingProfile {
  id: number;
  studentId: number;
  studentName: string;
  studentEmail: string;
  platform: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'GITHUB';
  profileUrl: string;
  username?: string;
  status: 'SUBMITTED' | 'VERIFIED' | 'NEEDS_CORRECTION';
  staffFeedback?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  lastSyncedAt?: string;
  lastSyncAttemptAt?: string;
  lastSyncStatus?: 'NEVER' | 'SYNCING' | 'SYNCED' | 'FAILED' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'UNSUPPORTED';
  lastSyncError?: string;
  easySolved?: number | null;
  mediumSolved?: number | null;
  hardSolved?: number | null;
  totalSolved?: number | null;
  contestRating?: number;
  globalRank?: number;
  score?: number;
  badgesCount?: number;
  activeDays?: number;
  activitySummary?: string;
  reposCount?: number;
  followersCount?: number;
  totalStars?: number;
  topLanguages?: string;
  latestSource?: string | null;
  latestSnapshotDate?: string;
  authorizedSyncSupported: boolean;
}

export interface CodingProfileSnapshot {
  id: number;
  codingProfileId: number;
  studentId: number;
  platform: string;
  easySolved: number | null;
  mediumSolved: number | null;
  hardSolved: number | null;
  totalSolved: number | null;
  contestRating?: number;
  globalRank?: number;
  score?: number;
  badgesCount?: number;
  activeDays?: number;
  activitySummary?: string;
  source: string;
  recordedByName?: string;
  notes?: string;
  snapshotDate: string;
  diffTotal: number;
}

export interface EmailTemplate {
  id: number;
  code: string;
  name: string;
  subjectTemplate: string;
  bodyTemplate: string;
  description?: string;
  enabled: boolean;
  updatedByName?: string;
  updatedAt?: string;
}

export interface NotificationLog {
  id: number;
  recipientUserId?: number;
  recipientName?: string;
  recipientEmail: string;
  templateCode: string;
  subject: string;
  body: string;
  status: 'QUEUED' | 'PENDING_RETRY' | 'SENT' | 'FAILED' | 'SKIPPED';
  errorMessage?: string;
  deliveryNote?: string;
  attemptCount?: number;
  maxAttempts?: number;
  nextRetryAt?: string;
  entityType?: string;
  entityId?: number;
  createdAt: string;
  sentAt?: string;
}

export interface MailConfigStatus {
  enabled: boolean;
  smtpHost: string;
  smtpPort: number;
  fromAddress: string;
  fromName: string;
  timezone: string;
  credentialsConfigured: boolean;
  issues: string[];
}

export interface AssessmentSummary {
  id: number;
  title: string;
  description?: string;
  assessmentType: 'ASSESSMENT' | 'MOCK_INTERVIEW';
  roundType: 'TECHNICAL' | 'APTITUDE' | 'CODING' | 'HR';
  instructions?: string;
  evaluationCriteria?: string;
  durationMinutes: number;
  passingScore?: number;
  totalMarks: number;
  scheduledStart?: string;
  scheduledEnd?: string;
  proctoringEnabled: boolean;
  screenShareRequired: boolean;
  tabSwitchLimit: number;
  status: 'DRAFT' | 'SCHEDULED' | 'LIVE' | 'COMPLETED' | 'ARCHIVED';
  resultsPublished: boolean;
  resultsPublishedAt?: string;
  createdByName: string;
  questionCount: number;
  assignedCount: number;
  attemptCount: number;
  createdAt: string;
}

export interface CodingTestCase {
  id?: number;
  sequenceNo?: number;
  inputData: string;
  expectedOutput: string;
  sample: boolean;
  explanation?: string;
}

export interface StaffQuestion {
  id: number;
  sequenceNo: number;
  questionType: 'MCQ' | 'CODING' | 'SHORT_ANSWER' | 'BEHAVIORAL';
  title?: string;
  questionText: string;
  inputFormat?: string;
  outputFormat?: string;
  constraintsText?: string;
  timeLimitMs?: number;
  memoryLimitMb?: number;
  topic?: string;
  marks: number;
  optionsJson?: string;
  correctAnswer?: string;
  testCasesJson?: string;
  testCases?: CodingTestCase[];
  evaluationRubric?: string;
}

export interface StudentQuestion {
  id: number;
  sequenceNo: number;
  questionType: 'MCQ' | 'CODING' | 'SHORT_ANSWER' | 'BEHAVIORAL';
  title?: string;
  questionText: string;
  inputFormat?: string;
  outputFormat?: string;
  constraintsText?: string;
  timeLimitMs?: number;
  memoryLimitMb?: number;
  topic?: string;
  marks: number;
  optionsJson?: string;
  testCasesJson?: string;
  sampleTestCases?: CodingTestCase[];
}

export interface SampleCaseResult {
  caseNumber: number;
  passed: boolean;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  stderr?: string;
  timeMs?: number;
}

export interface CodeExecutionResponse {
  submissionId: number;
  mode: 'RUN' | 'SUBMIT';
  language: 'JAVA' | 'PYTHON';
  status: 'ACCEPTED' | 'WRONG_ANSWER' | 'COMPILATION_ERROR' | 'RUNTIME_ERROR' | 'TIME_LIMIT_EXCEEDED' | 'EXECUTOR_UNAVAILABLE';
  passedCount: number;
  totalCount: number;
  executionTimeMs?: number;
  memoryKb?: number;
  score: number;
  message: string;
  stderr?: string;
  sampleResults: SampleCaseResult[];
  createdAt: string;
}

export interface CodeSubmissionHistoryItem {
  id: number;
  questionId: number;
  language: string;
  submissionMode: string;
  status: string;
  passedCount: number;
  totalCount: number;
  executionTimeMs?: number;
  memoryKb?: number;
  score: number;
  sourceCode: string;
  createdAt: string;
}

export interface RoomSignal {
  id: number;
  attemptId: number;
  senderUserId: number;
  senderName: string;
  senderRole: string;
  signalType: 'OFFER' | 'ANSWER' | 'ICE' | 'CHAT' | 'STATUS';
  payload: string;
  createdAt: string;
}

export interface StudentAssessmentListItem {
  assessmentId: number;
  title: string;
  description?: string;
  assessmentType: 'ASSESSMENT' | 'MOCK_INTERVIEW';
  roundType: 'TECHNICAL' | 'APTITUDE' | 'CODING' | 'HR';
  instructions?: string;
  durationMinutes: number;
  totalMarks: number;
  scheduledStart?: string;
  scheduledEnd?: string;
  proctoringEnabled: boolean;
  screenShareRequired: boolean;
  tabSwitchLimit: number;
  assessmentStatus: string;
  resultsPublished: boolean;
  attemptId?: number;
  attemptStatus: string;
  expiresAt?: string;
  totalScore?: number;
  overallFeedback?: string;
  tabSwitchCount: number;
}

export interface AssessmentAnswer {
  id: number;
  questionId: number;
  questionText: string;
  questionType: string;
  topic?: string;
  answerText?: string;
  selectedOption?: string;
  codeLanguage?: string;
  codeSubmission?: string;
  score?: number;
  maxMarks: number;
  staffFeedback?: string;
  autoGraded: boolean;
  correctAnswer?: string;
}

export interface ProctoringEvent {
  id: number;
  eventType: string;
  severity: 'INFO' | 'WARNING' | 'ALERT';
  details?: string;
  occurredAt: string;
}

export interface AttemptDetail {
  id: number;
  assessmentId: number;
  assessmentTitle: string;
  roundType: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  status: string;
  proctoringConsentGiven: boolean;
  proctoringConsentAt?: string;
  screenShareConsented: boolean;
  screenShareActive: boolean;
  startedAt?: string;
  expiresAt?: string;
  submittedAt?: string;
  tabSwitchCount: number;
  suspiciousEventsCount: number;
  autoScore?: number;
  staffScore?: number;
  totalScore?: number;
  totalMarks: number;
  overallFeedback?: string;
  privateStaffNotes?: string;
  scoreApproach?: number;
  scoreCorrectness?: number;
  scoreEfficiency?: number;
  scoreCommunication?: number;
  timeComplexity?: string;
  spaceComplexity?: string;
  evaluatedByName?: string;
  evaluatedAt?: string;
  resultsPublished: boolean;
  answers: AssessmentAnswer[];
  proctoringEvents: ProctoringEvent[];
}

export interface StudentAttemptSession {
  attemptId: number;
  assessmentId: number;
  title: string;
  assessmentType?: string;
  roundType: string;
  instructions?: string;
  durationMinutes: number;
  totalMarks: number;
  proctoringEnabled: boolean;
  screenShareRequired: boolean;
  tabSwitchLimit: number;
  status: string;
  proctoringConsentGiven: boolean;
  screenShareConsented: boolean;
  startedAt?: string;
  expiresAt?: string;
  tabSwitchCount: number;
  codeExecutorConfigured?: boolean;
  questions: StudentQuestion[];
  answers: AssessmentAnswer[];
}

export interface ManagedMaterial {
  id: number;
  topicId: number;
  topicName: string;
  categoryName: string;
  subject: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  skillTag?: string;
  title: string;
  resourceType: 'PDF' | 'NOTE' | 'VIDEO' | 'LINK' | 'CODING' | 'INTERVIEW';
  url?: string;
  external: boolean;
  hasUploadedFile: boolean;
  originalFilename?: string;
  contentType?: string;
  fileSizeBytes?: number;
  sourceName?: string;
  description?: string;
  createdByUserId?: number;
  createdByName?: string;
  dueDate?: string;
  assignmentNotes?: string;
  progressStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  accessCount: number;
  completedAt?: string;
  createdAt?: string;
}

export interface MaterialProgressRecord {
  studentId: number;
  studentName: string;
  studentEmail: string;
  resourceId: number;
  resourceTitle: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  accessCount: number;
  timeSpentSeconds: number;
  lastAccessedAt?: string;
  completedAt?: string;
  dueDate?: string;
}

export interface SkillRecommendation {
  area: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  recommendation: string;
}

export interface StudentComprehensiveAnalysis {
  studentId: number;
  studentName: string;
  studentEmail: string;
  department?: string;
  graduationYear?: number;
  leetcodeSolved: number;
  gfgSolved: number;
  hackerrankSolved: number;
  totalCodingSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  codingScore?: number;
  assignedTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  taskCompletionRate: number;
  aptitudeScore?: number;
  technicalScore?: number;
  codingAssessmentScore?: number;
  interviewScore?: number;
  assessmentsCompleted: number;
  materialsAssigned: number;
  materialsCompleted: number;
  overallScore?: number;
  readinessLevel: 'STRONG' | 'ON_TRACK' | 'NEEDS_GUIDANCE' | 'INSUFFICIENT_DATA';
  needsGuidance: boolean;
  weakAreas: string[];
  missingSkills: string[];
  recommendations: SkillRecommendation[];
  platformBreakdown: Record<string, number>;
  generatedAt: string;
}

export interface GroupSummary {
  groupKey: string;
  studentCount: number;
  avgCodingSolved: number;
  avgTaskCompletionRate: number;
  avgAptitudeScore?: number;
  avgTechnicalScore?: number;
  avgInterviewScore?: number;
  avgOverallScore?: number;
  studentsNeedingGuidance: number;
}

export interface AdvancedStaffReport {
  totalStudents: number;
  totalCodingSolved: number;
  avgCodingSolved: number;
  avgTaskCompletionRate: number;
  avgAptitudeScore?: number;
  avgTechnicalScore?: number;
  avgInterviewScore?: number;
  totalOverdueTasks: number;
  totalMaterialsCompleted: number;
  difficultyBreakdown: Record<string, number>;
  platformTotals: Record<string, number>;
  departmentBreakdown: GroupSummary[];
  batchBreakdown: GroupSummary[];
  topPerformers: StudentComprehensiveAnalysis[];
  studentsNeedingGuidance: StudentComprehensiveAnalysis[];
  allStudents: StudentComprehensiveAnalysis[];
  generatedAt: string;
}
