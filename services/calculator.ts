import { CalculationResult } from '@/types/database';
import { getCityByCityAndYear, getSalarySummariesByYear } from '@/lib/db';

/**
 * 计算社保缴费和公司应缴金额
 *
 * @param year - 计算年份（如 "2024"）
 * @param cityName - 城市名称（默认 "佛山"）
 * @returns 计算结果数组
 */
export async function calculateContributions(
  year: string,
  cityName: string = '佛山'
): Promise<{ success: boolean; results?: CalculationResult[]; error?: string }> {
  try {
    // 1. 获取城市社保标准
    const cityStandard = await getCityByCityAndYear(cityName, year);
    if (!cityStandard) {
      return {
        success: false,
        error: `未找到 ${cityName} ${year} 年的社保标准数据`
      };
    }

    const { base_min, base_max, rate } = cityStandard;

    // 2. 获取员工工资汇总数据
    const salarySummaries = await getSalarySummariesByYear(year);

    if (salarySummaries.length === 0) {
      return {
        success: false,
        error: `未找到 ${year} 年的工资数据`
      };
    }

    // 3. 计算每位员工的缴费基数和公司应缴金额
    const results: CalculationResult[] = salarySummaries.map(summary => {
      // 确定缴费基数
      let contributionBase: number;
      if (summary.avg_salary < base_min) {
        contributionBase = base_min;
      } else if (summary.avg_salary > base_max) {
        contributionBase = base_max;
      } else {
        contributionBase = summary.avg_salary;
      }

      // 计算公司应缴金额
      const companyFee = Math.round(contributionBase * rate * 100) / 100; // 保留两位小数

      return {
        employee_name: summary.employee_name,
        avg_salary: summary.avg_salary,
        contribution_base: contributionBase,
        company_fee: companyFee,
      };
    });

    return { success: true, results };
  } catch (error) {
    console.error('计算社保缴费失败:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '计算过程中发生未知错误'
    };
  }
}

/**
 * 格式化货币显示
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
