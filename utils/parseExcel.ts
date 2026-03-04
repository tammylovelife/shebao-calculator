import * as XLSX from 'xlsx';
import { City, Salary } from '@/types/database';

/**
 * 解析 cities Excel 文件
 *
 * Excel 格式要求:
 * | city_name | year | base_min | base_max | rate |
 * |-----------|------|----------|----------|------|
 * | 佛山      | 2024 | 1900     | 28017    | 0.15 |
 */
export function parseCitiesExcel(file: File): Promise<Omit<City, 'id'>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

        // 验证必需字段
        const requiredFields = ['city_name', 'year', 'base_min', 'base_max', 'rate'];
        for (const row of jsonData) {
          for (const field of requiredFields) {
            if (!(field in row)) {
              reject(new Error(`Excel 文件缺少必需字段: ${field}`));
              return;
            }
          }
        }

        // 转换为 City 类型
        const cities: Omit<City, 'id'>[] = jsonData.map(row => ({
          city_name: String(row.city_name),
          year: String(row.year),
          base_min: Number(row.base_min),
          base_max: Number(row.base_max),
          rate: Number(row.rate),
        }));

        resolve(cities);
      } catch (error) {
        reject(new Error(`解析 Excel 文件失败: ${error instanceof Error ? error.message : '未知错误'}`));
      }
    };

    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsBinaryString(file);
  });
}

/**
 * 解析 salaries Excel 文件
 *
 * Excel 格式要求:
 * | employee_id | employee_name | month  | salary_amount |
 * |-------------|---------------|--------|---------------|
 * | E001        | 张三          | 202401 | 8000          |
 */
export function parseSalariesExcel(file: File): Promise<Omit<Salary, 'id'>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

        // 验证必需字段
        const requiredFields = ['employee_id', 'employee_name', 'month', 'salary_amount'];
        for (const row of jsonData) {
          for (const field of requiredFields) {
            if (!(field in row)) {
              reject(new Error(`Excel 文件缺少必需字段: ${field}`));
              return;
            }
          }
        }

        // 转换为 Salary 类型
        const salaries: Omit<Salary, 'id'>[] = jsonData.map(row => ({
          employee_id: String(row.employee_id),
          employee_name: String(row.employee_name),
          month: String(row.month),
          salary_amount: Number(row.salary_amount),
        }));

        resolve(salaries);
      } catch (error) {
        reject(new Error(`解析 Excel 文件失败: ${error instanceof Error ? error.message : '未知错误'}`));
      }
    };

    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsBinaryString(file);
  });
}

/**
 * 验证 Excel 文件扩展名
 */
export function isValidExcelFile(fileName: string): boolean {
  const validExtensions = ['.xlsx', '.xls'];
  const lowerFileName = fileName.toLowerCase();
  return validExtensions.some(ext => lowerFileName.endsWith(ext));
}
