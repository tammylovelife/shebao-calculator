import { supabase } from './supabase';
import { City, Salary, Result, SalarySummary, TABLES } from '@/types/database';

// ============ Cities 表操作 ============

/**
 * 批量插入城市社保标准数据
 */
export async function insertCities(cities: Omit<City, 'id'>[]): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const { data, error } = await supabase
      .from(TABLES.CITIES)
      .insert(cities)
      .select();

    if (error) throw error;

    return { success: true, count: data?.length || 0 };
  } catch (error) {
    console.error('插入城市数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '未知错误' };
  }
}

/**
 * 根据城市名称和年份查询社保标准
 */
export async function getCityByCityAndYear(cityName: string, year: string): Promise<City | null> {
  try {
    const { data, error } = await supabase
      .from(TABLES.CITIES)
      .select('*')
      .eq('city_name', cityName)
      .eq('year', year)
      .single();

    if (error) {
      console.error('Supabase 错误:', JSON.stringify(error));
      throw new Error(error.message || JSON.stringify(error));
    }
    return data;
  } catch (error) {
    console.error('查询城市数据失败:', error);
    return null;
  }
}

/**
 * 清空城市表数据
 */
export async function clearCities(): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from(TABLES.CITIES)
      .delete()
      .neq('id', 0); // 删除所有记录的技巧

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('清空城市数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '未知错误' };
  }
}

// ============ Salaries 表操作 ============

/**
 * 批量插入工资数据
 */
export async function insertSalaries(salaries: Omit<Salary, 'id'>[]): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const { data, error } = await supabase
      .from(TABLES.SALARIES)
      .insert(salaries)
      .select();

    if (error) throw error;

    return { success: true, count: data?.length || 0 };
  } catch (error) {
    console.error('插入工资数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '未知错误' };
  }
}

/**
 * 根据年份查询工资数据
 */
export async function getSalariesByYear(year: string): Promise<Salary[]> {
  try {
    const { data, error } = await supabase
      .from(TABLES.SALARIES)
      .select('*')
      .like('month', `${year}%`); // 匹配年份开头的月份

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('查询工资数据失败:', error);
    return [];
  }
}

/**
 * 获取所有工资数据
 */
export async function getAllSalaries(): Promise<Salary[]> {
  try {
    const { data, error } = await supabase
      .from(TABLES.SALARIES)
      .select('*');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('查询工资数据失败:', error);
    return [];
  }
}

/**
 * 清空工资表数据
 */
export async function clearSalaries(): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from(TABLES.SALARIES)
      .delete()
      .neq('id', 0);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('清空工资数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '未知错误' };
  }
}

/**
 * 按员工分组计算年度月平均工资
 */
export async function getSalarySummariesByYear(year: string): Promise<SalarySummary[]> {
  const salaries = await getSalariesByYear(year);

  // 按员工姓名分组
  const grouped = new Map<string, { total: number; count: number }>();

  for (const salary of salaries) {
    const existing = grouped.get(salary.employee_name);
    if (existing) {
      existing.total += salary.salary_amount;
      existing.count += 1;
    } else {
      grouped.set(salary.employee_name, {
        total: salary.salary_amount,
        count: 1
      });
    }
  }

  // 转换为 SalarySummary 数组
  return Array.from(grouped.entries()).map(([employee_name, data]) => ({
    employee_name,
    total_salary: data.total,
    month_count: data.count,
    avg_salary: Math.round(data.total / data.count),
  }));
}

// ============ Results 表操作 ============

/**
 * 批量插入计算结果
 */
export async function insertResults(results: Omit<Result, 'id'>[]): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const { data, error } = await supabase
      .from(TABLES.RESULTS)
      .insert(results)
      .select();

    if (error) throw error;

    return { success: true, count: data?.length || 0 };
  } catch (error) {
    console.error('插入结果数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '未知错误' };
  }
}

/**
 * 获取所有计算结果
 */
export async function getAllResults(): Promise<Result[]> {
  try {
    const { data, error } = await supabase
      .from(TABLES.RESULTS)
      .select('*')
      .order('employee_name', { ascending: true });

    if (error) {
      console.error('Supabase 错误:', JSON.stringify(error));
      throw new Error(error.message || JSON.stringify(error));
    }
    return data || [];
  } catch (error) {
    console.error('查询结果数据失败:', error);
    return [];
  }
}

/**
 * 清空结果表数据（覆盖模式）
 */
export async function clearResults(): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from(TABLES.RESULTS)
      .delete()
      .neq('id', 0);

    if (error) {
      console.error('Supabase 错误:', JSON.stringify(error));
      throw new Error(error.message || JSON.stringify(error));
    }
    return { success: true };
  } catch (error) {
    console.error('清空结果数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '未知错误' };
  }
}

/**
 * 获取结果数量
 */
export async function getResultsCount(): Promise<number> {
  try {
    const { count, error } = await supabase
      .from(TABLES.RESULTS)
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('获取结果数量失败:', error);
    return 0;
  }
}
