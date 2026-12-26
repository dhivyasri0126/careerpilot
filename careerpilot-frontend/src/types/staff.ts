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
<<<<<<< HEAD
  totalSubmissions?: number | null;
=======
>>>>>>> divya/main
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
<<<<<<< HEAD
  totalSubmissions?: number | null;
=======
>>>>>>> divya/main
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

<<<<<<< HEAD
export interface LeetCodeSubmissionActivity {
  submissionId: string;
  title: string;
  titleSlug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'UNKNOWN';
  status: string;
  language?: string;
  submittedAt: string;
}

export interface StaffLeetCodeRefreshResponse {
  snapshot: LeetCodeProgressSnapshot;
  recentActivity: LeetCodeSubmissionActivity[];
}

=======
>>>>>>> divya/main
export interface CodingAssignment {
  id: number;
  title: string;
  description?: string;
<<<<<<< HEAD
  problemUrl: string;
=======
  problemUrl?: string;
  platform: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CUSTOM';
  assignmentType: 'CODING_PROBLEM' | 'CUSTOM';
  expectedOutcomes?: string;
>>>>>>> divya/main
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
<<<<<<< HEAD
=======
  overdueCount: number;
>>>>>>> divya/main
}

export interface StudentAssignment {
  id: number;
  assignmentId: number;
  title: string;
  description?: string;
<<<<<<< HEAD
  problemUrl: string;
=======
  problemUrl?: string;
  platform: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CUSTOM';
  assignmentType: 'CODING_PROBLEM' | 'CUSTOM';
  expectedOutcomes?: string;
>>>>>>> divya/main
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
<<<<<<< HEAD
=======
  latestSolutionText?: string;
>>>>>>> divya/main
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
<<<<<<< HEAD
=======
  platform?: 'LEETCODE' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CUSTOM';
>>>>>>> divya/main
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topic: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
<<<<<<< HEAD
  submissionUrl: string;
=======
  submissionUrl?: string;
  solutionText?: string;
>>>>>>> divya/main
  notesOrEvidence?: string;
  completedAt: string;
  reviewStatus: 'PENDING' | 'APPROVED' | 'NEEDS_CORRECTION';
  reviewFeedback?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  createdAt: string;
}
