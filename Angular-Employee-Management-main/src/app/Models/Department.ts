export interface Department {
  departmentId: number;
  name: string;
  managerId?: number | null;
  iconPath?: string | null;
  isActive: boolean;
}
