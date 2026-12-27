export interface GetContract {
    id: string;
    contractNumber: string;
    employeeName: string;
    salaryStructureName: string | null;
    basicSalary: number;
    startDate: string;
    endDate: string | null;
    status: string;
}
