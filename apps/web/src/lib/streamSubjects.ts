export const STREAM_SUBJECTS: Record<string, string[]> = {
  'Class 12 (Commerce)': [
    'Accountancy (Code 055)',
    'Business Studies (Code 054)',
    'Economics (Code 030)',
    'Mathematics (Code 041)',
    'Applied Mathematics (Code 241)',
    'Informatics Practices (Code 065)',
    'Computer Science (Code 083)',
    'Yoga (Code 841)',
    'Physical Education (Code 048)'
  ],
  'Class 12 (Science)': [
    'Physics (Code 042)',
    'Chemistry (Code 043)',
    'Biology (Code 044)',
    'Mathematics (Code 041)',
    'Applied Mathematics (Code 241)',
    'Computer Science (Code 083)',
    'Informatics Practices (Code 065)',
    'Yoga (Code 841)',
    'Physical Education (Code 048)'
  ],
  'Class 12 (Humanities)': [
    'History (Code 027)',
    'Political Science (Code 028)',
    'Geography (Code 029)',
    'Economics (Code 030)',
    'Computer Science (Code 083)',
    'Informatics Practices (Code 065)',
    'Yoga (Code 841)',
    'Physical Education (Code 048)'
  ]
};

export function getSubjectsForClassStream(classStream: string): string[] {
  if (STREAM_SUBJECTS[classStream]) {
    return STREAM_SUBJECTS[classStream];
  }
  const normalized = classStream.toLowerCase();
  if (normalized.includes('commerce')) return STREAM_SUBJECTS['Class 12 (Commerce)'];
  if (normalized.includes('science')) return STREAM_SUBJECTS['Class 12 (Science)'];
  if (normalized.includes('humanities') || normalized.includes('arts')) {
    return STREAM_SUBJECTS['Class 12 (Humanities)'];
  }
  return STREAM_SUBJECTS['Class 12 (Commerce)'];
}
