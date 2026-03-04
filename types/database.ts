// 数据库表类型定义

// 城市社保标准表
export interface City {
  id: number;
  city_name: string;
  year: string;
  base_min: number;
  base_max: number;
  rate: number;
}

// 员工工资表
export interface Salary {
  id: number;
  employee_id: string;
  employee_name: string;
  month: string; // YYYYMM 格式
  salary_amount: number;
}

// 计算结果表
export interface Result {
  id: number;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

// 员工工资汇总（用于计算）
export interface SalarySummary {
  employee_name: string;
  total_salary: number;
  month_count: number;
  avg_salary: number;
}

// 计算后的结果数据
export interface CalculationResult {
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

// 数据库表名
export const TABLES = {
  CITIES: 'cities',
  SALARIES: 'salaries',
  RESULTS: 'results',
} as const;
