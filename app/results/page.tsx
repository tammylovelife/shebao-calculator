'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Result } from '@/types/database';
import { getAllResults } from '@/lib/db';
import { formatCurrency } from '@/services/calculator';

export default function ResultsPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getAllResults();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen sunshine-bg">
      <div className="container mx-auto px-4 py-12">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-amber-800 mb-2">计算结果</h1>
          <p className="text-amber-600">五险一金计算结果展示</p>
        </div>

        {/* 返回按钮 */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-amber-600 hover:text-amber-800 transition-colors"
          >
            <span className="mr-1">←</span> 返回首页
          </Link>
        </div>

        {/* 内容区域 */}
        <div className="max-w-4xl mx-auto">
          {/* 加载状态 */}
          {loading && (
            <div className="bg-white rounded-2xl shadow-md p-12 border border-amber-100 text-center">
              <div className="spinner mx-auto mb-4"></div>
              <p className="text-amber-600">正在加载数据...</p>
            </div>
          )}

          {/* 错误状态 */}
          {!loading && error && (
            <div className="bg-red-50 rounded-2xl shadow-md p-8 border border-red-200">
              <p className="text-red-700 text-center">{error}</p>
            </div>
          )}

          {/* 空状态 */}
          {!loading && !error && results.length === 0 && (
            <div className="bg-white rounded-2xl shadow-md p-12 border border-amber-100 text-center">
              <p className="text-6xl mb-4">📊</p>
              <h3 className="text-xl font-bold text-amber-800 mb-2">暂无计算结果</h3>
              <p className="text-amber-600 mb-6">
                请先在"数据上传"页面上传数据并执行计算
              </p>
              <Link href="/upload">
                <button className="btn-primary">
                  前往上传数据
                </button>
              </Link>
            </div>
          )}

          {/* 结果表格 */}
          {!loading && !error && results.length > 0 && (
            <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-amber-100">
              {/* 统计信息 */}
              <div className="bg-amber-50 px-6 py-4 border-b border-amber-100">
                <p className="text-amber-700">
                  共 <span className="font-bold">{results.length}</span> 位员工的计算结果
                </p>
              </div>

              {/* 表格 */}
              <div className="overflow-x-auto">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>序号</th>
                      <th>员工姓名</th>
                      <th>年度月平均工资</th>
                      <th>缴费基数</th>
                      <th>公司应缴金额</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr key={result.id}>
                        <td>{index + 1}</td>
                        <td className="font-medium">{result.employee_name}</td>
                        <td>{formatCurrency(result.avg_salary)}</td>
                        <td>{formatCurrency(result.contribution_base)}</td>
                        <td className="font-bold text-amber-700">
                          {formatCurrency(result.company_fee)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 总计 */}
              <div className="bg-amber-50 px-6 py-4 border-t border-amber-100">
                <div className="flex justify-end">
                  <div className="text-right">
                    <p className="text-sm text-amber-600">公司应缴总额</p>
                    <p className="text-xl font-bold text-amber-800">
                      {formatCurrency(results.reduce((sum, r) => sum + r.company_fee, 0))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          {!loading && results.length > 0 && (
            <div className="mt-6 flex gap-4 justify-center">
              <button
                onClick={loadResults}
                className="btn-secondary"
              >
                刷新数据
              </button>
              <Link href="/upload">
                <button className="btn-primary">
                  重新计算
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
