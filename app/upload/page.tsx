'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  insertCities,
  insertSalaries,
  clearResults,
  insertResults,
  getResultsCount
} from '@/lib/db';
import { calculateContributions } from '@/services/calculator';
import { parseCitiesExcel, parseSalariesExcel, isValidExcelFile } from '@/utils/parseExcel';

export default function UploadPage() {
  const [citiesFile, setCitiesFile] = useState<File | null>(null);
  const [salariesFile, setSalariesFile] = useState<File | null>(null);
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedCity, setSelectedCity] = useState('佛山');
  const [isOverwrite, setIsOverwrite] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'idle' | 'uploading' | 'calculating' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });
  const [progressCount, setProgressCount] = useState(0);

  const handleCitiesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && isValidExcelFile(file.name)) {
      setCitiesFile(file);
    } else {
      alert('请选择有效的 Excel 文件 (.xlsx 或 .xls)');
    }
  };

  const handleSalariesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && isValidExcelFile(file.name)) {
      setSalariesFile(file);
    } else {
      alert('请选择有效的 Excel 文件 (.xlsx 或 .xls)');
    }
  };

  const handleUpload = async () => {
    if (!citiesFile || !salariesFile) {
      alert('请同时选择社保标准文件和工资数据文件');
      return;
    }

    setUploadStatus({ type: 'uploading', message: '正在解析并上传数据...' });

    try {
      // 解析 Excel 文件
      const cities = await parseCitiesExcel(citiesFile);
      const salaries = await parseSalariesExcel(salariesFile);

      // 上传到数据库
      const citiesResult = await insertCities(cities);
      const salariesResult = await insertSalaries(salaries);

      if (!citiesResult.success || !salariesResult.success) {
        throw new Error(citiesResult.error || salariesResult.error || '上传失败');
      }

      setUploadStatus({
        type: 'success',
        message: `上传成功！社保标准 ${citiesResult.count} 条，工资数据 ${salariesResult.count} 条`
      });
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: error instanceof Error ? error.message : '上传过程中发生错误'
      });
    }
  };

  const handleCalculate = async () => {
    // 使用用户选择的年份
    const currentYear = selectedYear;

    setUploadStatus({ type: 'calculating', message: '正在计算...' });

    try {
      // 如果是覆盖模式，先清空结果表
      if (isOverwrite) {
        await clearResults();
      }

      // 执行计算
      const result = await calculateContributions(currentYear, selectedCity);

      if (!result.success || !result.results) {
        throw new Error(result.error || '计算失败');
      }

      // 存储结果
      const insertResult = await insertResults(result.results);

      if (!insertResult.success) {
        throw new Error(insertResult.error || '存储结果失败');
      }

      setUploadStatus({
        type: 'success',
        message: `计算完成！共处理 ${result.results.length} 位员工`
      });

      // 获取当前结果总数
      const count = await getResultsCount();
      setProgressCount(count);
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: error instanceof Error ? error.message : '计算过程中发生错误'
      });
    }
  };

  return (
    <div className="min-h-screen sunshine-bg">
      <div className="container mx-auto px-4 py-12">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-amber-800 mb-2">数据上传与计算</h1>
          <p className="text-amber-600">上传 Excel 数据文件并触发计算</p>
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

        <div className="max-w-2xl mx-auto space-y-8">
          {/* 上传区域 */}
          <div className="bg-white rounded-2xl shadow-md p-8 border border-amber-100">
            <h2 className="text-xl font-bold text-amber-800 mb-6">Excel 文件上传</h2>

            {/* 社保标准文件 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-amber-700 mb-2">
                社保标准 (cities.xlsx)
              </label>
              <div className="upload-area">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleCitiesChange}
                  className="w-full"
                  id="cities-file"
                />
                <label htmlFor="cities-file" className="cursor-pointer">
                  <p className="text-amber-600">
                    {citiesFile ? citiesFile.name : '点击选择文件或拖拽到此处'}
                  </p>
                </label>
              </div>
            </div>

            {/* 工资数据文件 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-amber-700 mb-2">
                工资数据 (salaries.xlsx)
              </label>
              <div className="upload-area">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleSalariesChange}
                  className="w-full"
                  id="salaries-file"
                />
                <label htmlFor="salaries-file" className="cursor-pointer">
                  <p className="text-amber-600">
                    {salariesFile ? salariesFile.name : '点击选择文件或拖拽到此处'}
                  </p>
                </label>
              </div>
            </div>

            {/* 上传按钮 */}
            <button
              onClick={handleUpload}
              disabled={uploadStatus.type === 'uploading' || uploadStatus.type === 'calculating'}
              className="btn-primary w-full"
            >
              {uploadStatus.type === 'uploading' ? (
                <span className="flex items-center justify-center">
                  <span className="spinner mr-2"></span>
                  上传中...
                </span>
              ) : (
                '上传数据'
              )}
            </button>
          </div>

          {/* 计算区域 */}
          <div className="bg-white rounded-2xl shadow-md p-8 border border-amber-100">
            <h2 className="text-xl font-bold text-amber-800 mb-6">执行计算</h2>

            {/* 年份选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-amber-700 mb-3">
                选择计算年份
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-amber-200 text-amber-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="2023">2023 年</option>
                <option value="2024">2024 年</option>
                <option value="2025">2025 年</option>
                <option value="2026">2026 年</option>
              </select>
            </div>

            {/* 城市选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-amber-700 mb-3">
                选择城市
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-amber-200 text-amber-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="佛山">佛山</option>
                <option value="广州">广州</option>
                <option value="深圳">深圳</option>
                <option value="东莞">东莞</option>
                <option value="中山">中山</option>
                <option value="珠海">珠海</option>
              </select>
            </div>

            {/* 数据模式选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-amber-700 mb-3">
                数据存储模式
              </label>
              <div className="flex gap-6">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="mode"
                    checked={!isOverwrite}
                    onChange={() => setIsOverwrite(false)}
                    className="mr-2"
                  />
                  <span className="text-amber-700">追加模式（保留历史数据）</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="mode"
                    checked={isOverwrite}
                    onChange={() => setIsOverwrite(true)}
                    className="mr-2"
                  />
                  <span className="text-amber-700">覆盖模式（清空后重新计算）</span>
                </label>
              </div>
            </div>

            {/* 计算按钮 */}
            <button
              onClick={handleCalculate}
              disabled={uploadStatus.type === 'uploading' || uploadStatus.type === 'calculating'}
              className="btn-primary w-full"
            >
              {uploadStatus.type === 'calculating' ? (
                <span className="flex items-center justify-center">
                  <span className="spinner mr-2"></span>
                  计算中...
                </span>
              ) : (
                '执行计算并存储结果'
              )}
            </button>
          </div>

          {/* 状态提示 */}
          {uploadStatus.type !== 'idle' && (
            <div className={`p-4 rounded-xl ${
              uploadStatus.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : uploadStatus.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              <div className="flex items-center">
                {uploadStatus.type === 'uploading' || uploadStatus.type === 'calculating' ? (
                  <span className="spinner mr-3"></span>
                ) : uploadStatus.type === 'success' ? (
                  <span className="mr-3">✓</span>
                ) : uploadStatus.type === 'error' ? (
                  <span className="mr-3">✕</span>
                ) : null}
                <span>{uploadStatus.message}</span>
              </div>
            </div>
          )}

          {/* 结果统计 */}
          {progressCount > 0 && (
            <div className="bg-white rounded-2xl shadow-md p-6 border border-amber-100 text-center">
              <p className="text-amber-600">当前数据库中共有 <span className="font-bold text-amber-800">{progressCount}</span> 条计算结果</p>
            </div>
          )}

          {/* 查看结果按钮 */}
          <Link href="/results" className="block">
            <button className="btn-secondary w-full">
              查看计算结果
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
