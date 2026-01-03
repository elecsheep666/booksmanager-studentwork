# 图书管理系统

一个基于 Flask 和 SQLite 的现代化图书管理系统，提供完整的图书借阅、归还、用户管理等功能。

## 功能特性

- **图书管理**
  - 图书的增删改查
  - 按标题、作者、ISBN、分类搜索图书
  - 图书库存管理

- **用户管理**
  - 用户（学生/教师）的增删改查
  - 按姓名、学号/工号搜索用户
  - 用户类型区分（学生/教师）

- **借阅管理**
  - 办理图书借阅
  - 办理图书归还
  - 图书续借
  - 查看当前借阅记录
  - 查看历史借阅记录
  - 逾期记录管理

- **借阅规则管理**
  - 针对不同用户类型设置不同的借阅规则
  - 可配置最大借阅天数
  - 可配置最大借阅数量

- **数据统计**
  - 图书借阅排行榜
  - 用户借阅数量统计
  - 分类借阅比例统计

- **系统特性**
  - 前后端分离架构
  - RESTful API 设计
  - 完善的错误处理机制
  - Docker 容器化部署
  - 响应式前端界面

## 技术栈

### 后端
- **框架**: Flask 3.0+
- **数据库**: SQLite 3
- **跨域**: Flask-CORS
- **Python 版本**: 3.9+

### 前端
- **技术**: 原生 HTML/CSS/JavaScript
- **Web 服务器**: Nginx (生产环境)

### 部署
- **容器化**: Docker & Docker Compose
- **反向代理**: Nginx

## 项目结构

```
my-web-app/
├── backend/                 # 后端代码
│   ├── app/                # 应用核心代码
│   │   ├── models/         # 数据模型
│   │   │   ├── book.py
│   │   │   ├── user.py
│   │   │   ├── borrow_record.py
│   │   │   └── borrow_rule.py
│   │   ├── routes/         # API 路由
│   │   │   ├── books.py
│   │   │   ├── users.py
│   │   │   ├── borrow.py
│   │   │   └── stats.py
│   │   ├── services/       # 业务逻辑层
│   │   │   └── book_service.py
│   │   ├── utils/          # 工具类
│   │   │   ├── database.py
│   │   │   ├── logger.py
│   │   │   ├── validators.py
│   │   │   └── error_handlers.py
│   │   ├── config.py       # 配置文件
│   │   ├── errors.py       # 错误定义
│   │   └── __init__.py
│   ├── data/               # 数据库文件目录
│   ├── logs/               # 日志文件目录
│   ├── requirements.txt    # Python 依赖
│   ├── run.py             # 应用入口
│   └── server.py          # 备用启动文件
├── frontend/              # 前端代码
│   ├── index.html         # 主页面
│   ├── style.css          # 样式文件
│   └── js/                # JavaScript 文件
│       ├── api.js         # API 调用
│       ├── app.js         # 应用逻辑
│       ├── services.js    # 服务层
│       ├── utils.js       # 工具函数
│       └── modules/       # 功能模块
│           ├── books.js
│           ├── users.js
│           ├── borrow.js
│           └── stats.js
├── Dockerfile             # Docker 镜像配置
├── docker-compose.yml     # Docker Compose 配置（开发环境）
├── docker-compose.prod.yml # Docker Compose 配置（生产环境）
├── nginx.conf             # Nginx 配置（开发环境）
├── nginx.prod.conf        # Nginx 配置（生产环境）
├── DEPLOYMENT.md          # 部署文档
└── README.md             # 项目说明
```

## 快速开始

### 方式一：使用 Docker（推荐）

#### 开发环境

1. 克隆项目
```bash
git clone <repository-url>
cd my-web-app
```

2. 启动服务
```bash
docker-compose up -d
```

3. 访问系统
- 前端: http://localhost
- 后端 API: http://localhost:5000

#### 生产环境

1. 构建生产镜像
```bash
docker-compose -f docker-compose.prod.yml build
```

2. 启动生产服务
```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. 访问系统
- 前端: http://localhost
- 后端 API: http://localhost:5000

详细的部署指南请参考 [DEPLOYMENT.md](DEPLOYMENT.md)

### 方式二：本地开发

#### 环境要求
- Python 3.9+
- pip

#### 安装步骤

1. 创建虚拟环境
```bash
cd backend
python -m venv venv
```

2. 激活虚拟环境

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

3. 安装依赖
```bash
pip install -r requirements.txt
```

4. 启动后端服务
```bash
python run.py
```

后端服务将在 http://localhost:5000 启动

5. 启动前端服务

使用简单的 HTTP 服务器：
```bash
cd frontend
python -m http.server 8080
```

或使用其他 HTTP 服务器（如 nginx、apache 等）

6. 访问系统
- 前端: http://localhost:8080
- 后端 API: http://localhost:5000

## API 文档

### 基础信息
- Base URL: `http://localhost:5000`
- 数据格式: JSON

### 图书管理 API

#### 获取所有图书
```http
GET /api/books
```

查询参数:
- `title`: 图书标题（模糊搜索）
- `author`: 作者（模糊搜索）
- `isbn`: ISBN（模糊搜索）
- `category`: 分类（模糊搜索）

示例:
```bash
curl http://localhost:5000/api/books?title=Python
```

#### 添加图书
```http
POST /api/books
Content-Type: application/json
```

请求体:
```json
{
  "title": "Python编程从入门到实践",
  "author": "Eric Matthes",
  "isbn": "978-7-115-42802-8",
  "publisher": "人民邮电出版社",
  "publish_date": "2016-07-01",
  "category": "计算机",
  "total_count": 10,
  "available_count": 10
}
```

#### 获取图书详情
```http
GET /api/books/{book_id}
```

#### 更新图书信息
```http
PUT /api/books/{book_id}
Content-Type: application/json
```

#### 删除图书
```http
DELETE /api/books/{book_id}
```

### 用户管理 API

#### 获取所有用户
```http
GET /api/users
```

查询参数:
- `name`: 姓名（模糊搜索）
- `student_id`: 学号/工号（模糊搜索）

#### 添加用户
```http
POST /api/users
Content-Type: application/json
```

请求体:
```json
{
  "name": "张三",
  "student_id": "20230001",
  "contact": "zhangsan@example.com",
  "user_type": "student"
}
```

#### 获取用户详情
```http
GET /api/users/{user_id}
```

#### 更新用户信息
```http
PUT /api/users/{user_id}
Content-Type: application/json
```

#### 删除用户
```http
DELETE /api/users/{user_id}
```

### 借阅管理 API

#### 办理借阅
```http
POST /api/borrow
Content-Type: application/json
```

请求体:
```json
{
  "student_id": "20230001",
  "book_id": 1
}
```

#### 办理归还
```http
POST /api/return
Content-Type: application/json
```

请求体:
```json
{
  "record_id": 1
}
```

#### 续借图书
```http
POST /api/renew
Content-Type: application/json
```

请求体:
```json
{
  "record_id": 1
}
```

#### 获取当前借阅记录
```http
GET /api/borrow-records/current
```

#### 获取历史借阅记录
```http
GET /api/borrow-records/history
```

#### 获取逾期记录
```http
GET /api/borrow-records/overdue
```

#### 获取借阅规则
```http
GET /api/borrow-rules
```

#### 更新借阅规则
```http
PUT /api/borrow-rules/{rule_id}
Content-Type: application/json
```

请求体:
```json
{
  "max_days": 30,
  "max_count": 5
}
```

### 数据统计 API

#### 图书借阅排行榜
```http
GET /api/stats/top-books
```

#### 用户借阅数量统计
```http
GET /api/stats/user-borrows
```

#### 分类借阅比例统计
```http
GET /api/stats/category-stats
```

## 数据库设计

### 表结构

#### books（图书表）
```sql
CREATE TABLE books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    isbn TEXT UNIQUE NOT NULL,
    publisher TEXT,
    publish_date TEXT,
    category TEXT,
    total_count INTEGER NOT NULL,
    available_count INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### users（用户表）
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    student_id TEXT UNIQUE NOT NULL,
    contact TEXT,
    user_type TEXT NOT NULL CHECK (user_type IN ('student', 'teacher')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### borrow_rules（借阅规则表）
```sql
CREATE TABLE borrow_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_type TEXT NOT NULL CHECK (user_type IN ('student', 'teacher')),
    max_days INTEGER NOT NULL,
    max_count INTEGER NOT NULL
)
```

#### borrow_records（借阅记录表）
```sql
CREATE TABLE borrow_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL,
    borrow_date TEXT NOT NULL,
    due_date TEXT NOT NULL,
    return_date TEXT,
    status TEXT NOT NULL DEFAULT 'borrowed' CHECK (status IN ('borrowed', 'returned', 'overdue')),
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (book_id) REFERENCES books (id)
)
```

## 默认配置

### 借阅规则
- **学生**: 最多借阅 5 本，借阅期限 30 天
- **教师**: 最多借阅 10 本，借阅期限 60 天

### 端口配置
- **前端**: 80
- **后端 API**: 5000

## 常见问题

### 1. 如何重置数据库？
删除 `backend/data/library.db` 文件，重启服务即可自动创建新数据库。

### 2. 如何修改端口？
编辑 `docker-compose.yml` 或 `docker-compose.prod.yml` 文件中的端口映射。

### 3. 如何查看日志？
```bash
# 查看所有服务日志
docker-compose logs -f

# 查看后端日志
docker-compose logs -f backend

# 查看前端日志
docker-compose logs -f frontend
```

### 4. 如何备份数据库？
```bash
cp backend/data/library.db backend/data/library.db.backup
```

### 5. 如何恢复数据库？
```bash
cp backend/data/library.db.backup backend/data/library.db
docker-compose restart backend
```

## 开发指南

### 添加新的 API 端点

1. 在 `backend/app/routes/` 目录下创建或编辑路由文件
2. 在 `backend/app/services/` 目录下添加业务逻辑
3. 在 `backend/app/models/` 目录下添加数据模型（如需要）
4. 在 `backend/app/__init__.py` 中注册蓝图

### 添加新的前端页面

1. 在 `frontend/js/modules/` 目录下创建模块文件
2. 在 `frontend/index.html` 中添加对应的页面元素
3. 在 `frontend/js/app.js` 中添加页面切换逻辑

### 代码规范

- 遵循 PEP 8 Python 代码规范
- 使用有意义的变量和函数命名
- 添加必要的注释和文档字符串
- 保持代码简洁和可读性

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证。

## 联系方式

如有问题或建议，请通过以下方式联系：
- 提交 Issue
- 发送邮件至 [your-email@example.com]

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 实现基本的图书管理功能
- 实现用户管理功能
- 实现借阅管理功能
- 实现数据统计功能
- 支持 Docker 部署
