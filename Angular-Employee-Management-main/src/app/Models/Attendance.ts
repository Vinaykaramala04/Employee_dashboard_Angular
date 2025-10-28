export interface Attendance {
  attendanceId: number;
  employeeId: number|null;
  date: string;       // ISO date string
   checkIn?: string | null;  // can be null in DB
  checkOut?: string | null;
  status: string;     // Present, Absent, Leave
  isActive: boolean;
  approvedById?: number | null;
  approvedDate?: string | null;
}
