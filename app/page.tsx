import NavCard from '@/components/NavCard';

export default function HomePage() {
  return (
    <div className="min-h-screen sunshine-bg">
      <div className="container mx-auto px-4 py-12">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-amber-800 mb-3">
            五险一金计算器
          </h1>
          <p className="text-amber-600">
            根据员工工资数据和城市社保标准，快速计算公司应缴纳的社保公积金费用
          </p>
        </div>

        {/* 导航卡片 */}
        <div className="max-w-2xl mx-auto space-y-6">
          <NavCard
            title="数据上传"
            description="上传社保标准和工资数据，进行计算"
            href="/upload"
            icon="📤"
          />
          <NavCard
            title="结果查询"
            description="查看五险一金计算结果"
            href="/results"
            icon="📊"
          />
        </div>

        {/* 页脚 */}
        <footer className="text-center mt-16 text-amber-500 text-sm">
          <p>五险一金计算器 © 2024</p>
        </footer>
      </div>
    </div>
  );
}
