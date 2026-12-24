export interface StaffDashboardSummary {
  totalAssignedStudents: number;
  profileSubmittedCount: number;
  profileNotSubmittedCount: number;
  totalAssignedProblems: number;
  pendingSubmissions: number;
  studentsMeetingTarget: number;
  overallCompletionRate: number;
  totalApprovedSubmissions: number;
  totalOverdueAssignments: number;
}

export interface StaffStudentSummary {
  studentId: number;
  userId: number;
  name: string;
  email: string;
  college?: string;
  department?: string;
  graduationYear?: number;
  phone?: string;
  leetcodeUrl?: string;
  leetcodeUsername?: string;
  profileStatus: 'NOT_SUBMITTED' | 'SUBMITTED' | 'VERIFIED' | 'NEEDS_CORRECTION';
  profileStaffFeedback?: string;
  profileSubmittedAt?: string;
  profileUpdatedAt?: string;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
  totalSolved?: number;
  contestRating?: number;
  targetProblems?: number;
  lastSnapshotDate?: string;
  lastSnapshotSource?: string;
  assignedCount: number;
  completedCount: number;
  overdueCount: number;
  assignmentCompletionRate: number;
  meetingTarget: boolean;
  needsSupport: boolean;
}

export interface StaffProgressReport {
  totalAssignedStudents: number;
  totalSolvedProblems: number;
  totalEasySolved: number;
  totalMediumSolved: number;
  totalHardSolved: number;
  averageProblemsSolved: number;
  overallCompletionRate: number;
  overdueAssignmentsTotal: number;
  difficultyBreakdown: {
    EASY: number;
    MEDIUM: number;
    HARD: number;
  };
  students: StaffStudentSummary[];
  studentsNeedingSupport: StaffStudentSummary[];
}

export interface StudentLeetCodeProfile {
  id?: number;
  studentId: number;
  userId: number;
  studentName: string;
  studentEmail: string;
  leetcodeUrl?: string;
  leetcodeUsername?: string;
  status: 'NOT_SUBMITTED' | 'SUBMITTED' | 'VERIFIED' | 'NEEDS_CORRECTION';
  staffFeedback?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeetCodeProgressSnapshot {
  id: number;
  studentId: number;
  studentName: string;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalSolved: number;
  contestRating?: number;
  targetProblems: number;
  source: string;
  recordedByName?: string;
  notes?: string;
  snapshotDate: string;
  createdAt: string;
  diffEasy?: number;
  diffMedium?: number;
  diffHard?: number;
  diffTotal?: number;
}

export interface CodingAssignment {
  id: number;
  title: string;
  description?: string;
  problemUrl?: string;
  platform: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CUSTOM';
  assignmentType: 'CODING_PROBLEM' | 'CUSTOM';
  expectedOutcomes?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topic: string;
  targetBatch?: string;
  dueDate?: string;
  requiredProblemsCount: number;
  notes?: string;
  createdByUserId: number;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  assignedCount: number;
  completedCount: number;
  pendingReviewCount: number;
  overdueCount: number;
}

export interface StudentAssignment {
  id: number;
  assignmentId: number;
  title: string;
  description?: string;
  problemUrl?: string;
  platform: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CUSTOM';
  assignmentType: 'CODING_PROBLEM' | 'CUSTOM';
  expectedOutcomes?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topic: string;
  dueDate?: string;
  requiredProblemsCount: number;
  notes?: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'SUBMITTED' | 'APPROVED' | 'NEEDS_CORRECTION' | 'OVERDUE';
  assignedAt: string;
  updatedAt: string;
  latestSubmissionId?: number;
  latestSubmissionUrl?: string;
  latestSolutionText?: string;
  latestNotesOrEvidence?: string;
  latestReviewStatus?: 'PENDING' | 'APPROVED' | 'NEEDS_CORRECTION';
  latestReviewFeedback?: string;
  latestCompletedAt?: string;
}

export interface AssignmentSubmission {
  id: number;
  studentAssignmentId: number;
  assignmentId: number;
  assignmentTitle: string;
  platform?: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CUSTOM';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topic: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  submissionUrl?: string;
  solutionText?: string;
  notesOrEvidence?: string;
  completedAt: string;
  reviewStatus: 'PENDING' | 'APPROVED' | 'NEEDS_CORRECTION';
  reviewFeedback?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  createdAt: string;
}
