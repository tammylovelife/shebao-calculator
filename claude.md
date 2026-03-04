# 五险一金计算器 - 项目上下文文档

> 本文档是项目的"上下文管理中枢"，所有开发工作都将参考此文件，确保不偏离方向。

---

## 项目概述

**项目名称**: 五险一金计算器 (Social Insurance Calculator)

**项目目标**: 构建一个迷你 Web 应用，根据员工工资数据和城市社保标准，计算公司为每位员工应缴纳的社保公积金费用。

**核心流程**: 员工工资数据 → 计算年度月平均工资 → 对比社保基数上下限 → 确定缴费基数 → 计算公司应缴金额 → 展示结果

---

## 技术栈

| 层级 | 技术 | 版本说明 |
|------|------|----------|
| 前端框架 | Next.js | App Router (Next.js 14+) |
| UI 组件 | React | |
| 样式 | Tailwind CSS | 使用 @apply 指向 CSS 文件样式，避免写死组件 |
| 后端/数据库 | Supabase | PostgreSQL + SDK |
| 文件处理 | xlsx / papaparse | Excel 解析 |
| HTTP 客户端 | fetch / Supabase JS Client | |

---

## 数据库设计 (Supabase)

### 表结构

#### 1. cities (城市社保标准表)
```sql
CREATE TABLE cities (
  id INT PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INT NOT NULL,
  base_max INT NOT NULL,
  rate FLOAT NOT NULL
);
```

**字段说明**:
- `id`: 主键，自增
- `city_name`: 城市名称（如 "佛山"）
- `year`: 社保标准年份（如 "2024"）
- `base_min`: 社保基数下限
- `base_max`: 社保基数上限
- `rate`: 综合缴纳比例（如 0.15 表示 15%）

**扩展性设计**: 虽然目前只存储佛山数据，但表结构支持多城市扩展。

#### 2. salaries (员工工资表)
```sql
CREATE TABLE salaries (
  id INT PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INT NOT NULL
);
```

**字段说明**:
- `id`: 主键，自增
- `employee_id`: 员工工号
- `employee_name`: 员工姓名
- `month`: 工资月份（格式: YYYYMM，如 "202401"）
- `salary_amount`: 当月工资金额

#### 3. results (计算结果表)
```sql
CREATE TABLE results (
  id INT PRIMARY KEY,
  employee_name TEXT NOT NULL,
  avg_salary FLOAT NOT NULL,
  contribution_base FLOAT NOT NULL,
  company_fee FLOAT NOT NULL
);
```

**字段说明**:
- `id`: 主键，自增
- `employee_name`: 员工姓名
- `avg_salary`: 年度月平均工资
- `contribution_base`: 最终缴费基数
- `company_fee`: 公司应缴纳金额

---

## 核心业务逻辑

### 计算函数 (calculateContributions)

```
输入: cities 表数据, salaries 表数据
输出: results 表数据

执行步骤:
1. 从 salaries 表读取所有数据

2. 按员工姓名 (employee_name) 分组
   - 筛选出指定自然年（如 2024）的工资记录
   - 计算每位员工的"年度月平均工资" = SUM(salary_amount) / COUNT(月份)
   - 注意: 按实际月份数计算，新员工不足12个月则按实际月份

3. 从 cities 表获取佛山社保标准
   - year: "2024"
   - base_min: 基数下限
   - base_max: 基数上限
   - rate: 缴纳比例

4. 确定每位员工的"最终缴费基数"
   - IF avg_salary < base_min THEN contribution_base = base_min
   - ELSE IF avg_salary > base_max THEN contribution_base = base_max
   - ELSE contribution_base = avg_salary

5. 计算"公司应缴纳金额"
   - company_fee = contribution_base * rate

6. 存储结果到 results 表（支持追加/覆盖模式）
```

---

## 前端页面设计

### 1. 主页 (/)

**定位**: 应用入口和导航中枢

**布局**: 居中容器，两个垂直排列的功能卡片

**样式风格**: 阳光柔和
- 背景色: 暖色调浅色背景（如 amber-50 或 orange-50）
- 卡片: 白色背景，柔和阴影，圆角
- 悬停效果: 轻微上浮 + 阴影加深

**卡片一: 数据上传**
- 标题: "数据上传"
- 描述: "上传社保标准和工资数据，进行计算"
- 点击跳转: `/upload`

**卡片二: 结果查询**
- 标题: "结果查询"
- 描述: "查看五险一金计算结果"
- 点击跳转: `/results`

### 2. 数据上传页 (/upload)

**定位**: 后台操作控制面板

**功能**:

**区域一: Excel 上传**
- 文件1: "社保标准 (cities)" 文件上传控件
- 文件2: "工资数据 (salaries)" 文件上传控件
- 按钮: "上传数据" → 解析 Excel 并插入 Supabase

**区域二: 计算触发**
- 按钮: "执行计算并存储结果" → 触发核心计算逻辑
- 进度提示: 显示"正在计算..."，完成后显示"计算完成！共处理 N 位员工"

**数据模式选择**:
- 选项: 追加模式 / 覆盖模式（单选按钮）

### 3. 结果查询页 (/results)

**定位**: 计算成果展示页面

**功能**:
- 页面加载时自动从 Supabase results 表获取数据
- 使用 Tailwind CSS 表格展示

**表格结构**:
| 员工姓名 | 年度月平均工资 | 缴费基数 | 公司应缴金额 |
|----------|----------------|----------|--------------|
| 张三     | ¥8,000         | ¥8,000   | ¥1,200       |
| ...      | ...            | ...      | ...          |

**样式**: 简洁清爽，斑马纹行，圆角边框

---

## 开发任务清单 (TodoList)

### 阶段一: 项目初始化
- [ ] 创建 Next.js 项目 (使用 App Router)
- [ ] 安装依赖: Tailwind CSS, Supabase SDK, xlsx
- [ ] 配置 Tailwind CSS
- [ ] 创建 Supabase 项目
- [ ] 配置环境变量 (.env.local)
- [ ] 在 Supabase 中创建三张表 (cities, salaries, results)

### 阶段二: 数据库层
- [ ] 创建 Supabase 客户端实例 (lib/supabase.ts)
- [ ] 创建数据库类型定义 (types/database.ts)
- [ ] 编写数据访问函数:
  - [ ] insertCities() - 批量插入城市数据
  - [ ] insertSalaries() - 批量插入工资数据
  - [ ] getSalariesByYear() - 按年份查询工资数据
  - [ ] getCitiesByCityAndYear() - 查询城市社保标准
  - [ ] insertResults() - 批量插入计算结果
  - [ ] clearResults() - 清空结果表（覆盖模式）
  - [ ] getResults() - 查询所有结果

### 阶段三: 核心计算逻辑
- [ ] 创建计算服务 (services/calculator.ts)
- [ ] 实现按员工分组计算年度月平均工资
- [ ] 实现基数上下限比较逻辑
- [ ] 实现公司应缴金额计算
- [ ] 添加单元测试

### 阶段四: 主页 (/)
- [ ] 创建 page.tsx
- [ ] 创建卡片组件 (components/NavCard.tsx)
- [ ] 实现阳光柔和样式 (使用 @apply 指向 styles/globals.css)
- [ ] 添加路由跳转

### 阶段五: 上传页 (/upload)
- [ ] 创建 page.tsx
- [ ] 创建文件上传组件 (components/FileUploader.tsx)
- [ ] 实现 Excel 解析功能 (utils/parseExcel.ts)
- [ ] 实现数据上传到 Supabase
- [ ] 实现进度提示 UI
- [ ] 实现计算触发按钮
- [ ] 添加追加/覆盖模式选择

### 阶段六: 结果页 (/results)
- [ ] 创建 page.tsx
- [ ] 创建结果表格组件 (components/ResultsTable.tsx)
- [ ] 实现数据获取和展示
- [ ] 添加货币格式化
- [ ] 添加空状态处理

### 阶段七: 优化与测试
- [ ] 添加错误处理和用户提示
- [ ] 添加加载状态
- [ ] 响应式设计测试
- [ ] 端到端功能测试
- [ ] 部署准备

---

## 项目文件结构 (预览)

```
shebao/
├── app/
│   ├── page.tsx              # 主页
│   ├── upload/
│   │   └── page.tsx          # 上传页
│   ├── results/
│   │   └── page.tsx          # 结果页
│   └── layout.tsx            # 根布局
├── components/
│   ├── NavCard.tsx           # 导航卡片组件
│   ├── FileUploader.tsx      # 文件上传组件
│   └── ResultsTable.tsx      # 结果表格组件
├── lib/
│   └── supabase.ts           # Supabase 客户端
├── services/
│   └── calculator.ts         # 计算服务
├── utils/
│   └── parseExcel.ts         # Excel 解析工具
├── types/
│   └── database.ts           # 数据库类型定义
├── styles/
│   └── globals.css           # 全局样式 (使用 @apply)
├── .env.local                # 环境变量
├── next.config.js
├── tailwind.config.js
├── package.json
└── claude.md                 # 本文件
```

---

## 环境变量配置

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Excel 文件格式规范

### cities.xlsx
| city_name | year | base_min | base_max | rate |
|-----------|------|----------|----------|------|
| 佛山      | 2024 | 1900     | 28017    | 0.15 |

### salaries.xlsx
| employee_id | employee_name | month  | salary_amount |
|-------------|---------------|--------|---------------|
| E001        | 张三          | 202401 | 8000          |
| E001        | 张三          | 202402 | 8500          |
| ...         | ...           | ...    | ...           |

---

## 开发原则

1. **样式优先使用 @apply**: 组件中尽量使用 `className="card-class"`，在 globals.css 中定义 `.card-class { @apply ... }`
2. **保持扩展性**: 虽然当前只支持佛山，但代码设计要便于未来扩展多城市
3. **错误友好**: 所有异步操作都要有错误处理和用户提示
4. **进度反馈**: 上传和计算过程要有明确的进度提示
5. **数据安全**: 使用 Supabase RLS 策略保护数据
