export interface CreateEmploymentAssignmentDto {
  departmentId: string;
  positionId: string;
  managerId: string | null;
  workingScheduleId: string | null;
  effectiveFrom: string;
}
