# 图书管理系统 - 云服务器部署指南

## 部署前准备

### 本地环境准备
1. 确保本地已安装 Docker
2. 确保本地已安装 Git（用于打包）
3. 确保有云服务器的 SSH 访问权限

### 云服务器环境准备
- 操作系统：Linux（推荐 Ubuntu 20.04+ 或 CentOS 7+）
- 已安装 Docker 和 Docker Compose
- 已开放端口：80（HTTP）、5000（后端API）

---

## 第一阶段：本地操作（打包项目）

### 步骤1：进入项目目录
在本地打开终端或命令行，进入项目目录：
```bash
cd d:\TREA_project\FirstTest\my-web-app
```

### 步骤2：创建部署包
使用以下命令创建部署包（排除不必要的文件）：
```bash
tar -czf library-management.tar.gz \
  --exclude='.git' \
  --exclude='__pycache__' \
  --exclude='*.pyc' \
  --exclude='venv' \
  --exclude='.env' \
  --exclude='backend/data/*.db' \
  --exclude='backend/logs/*.log' \
  backend/ frontend/ Dockerfile docker-compose.prod.yml nginx.prod.conf .dockerignore
```

### 步骤3：上传到云服务器
将打包好的文件上传到云服务器（替换 `your-server-ip` 为您的服务器IP）：
```bash
scp library-management.tar.gz root@your-server-ip:/tmp/
```

---

## 第二阶段：云服务器操作（部署项目）

### 步骤4：登录云服务器
使用 SSH 登录到您的云服务器：
```bash
ssh root@your-server-ip
```

### 步骤5：创建项目目录
在云服务器上创建项目目录：
```bash
mkdir -p /opt/library-management
cd /opt/library-management
```

### 步骤6：解压部署包
解压上传的部署包：
```bash
tar -xzf /tmp/library-management.tar.gz -C /opt/library-management
```

### 步骤7：创建必要的目录
创建数据和日志目录：
```bash
mkdir -p /opt/library-management/backend/data
mkdir -p /opt/library-management/backend/logs
```

### 步骤8：设置目录权限
设置目录权限（确保 Docker 容器可以访问）：
```bash
chmod -R 755 /opt/library-management
chmod -R 777 /opt/library-management/backend/data
chmod -R 777 /opt/library-management/backend/logs
```

### 步骤9：构建 Docker 镜像
构建后端 Docker 镜像：
```bash
docker-compose -f docker-compose.prod.yml build
```

### 步骤10：启动服务
启动所有服务：
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 步骤11：检查服务状态
检查服务是否正常运行：
```bash
docker-compose -f docker-compose.prod.yml ps
```

应该看到两个容器都在运行：
- `library-management_backend_1`
- `library-management_frontend_1`

### 步骤12：查看日志（可选）
如果需要查看日志：
```bash
# 查看所有服务日志
docker-compose -f docker-compose.prod.yml logs -f

# 只查看后端日志
docker-compose -f docker-compose.prod.yml logs -f backend

# 只查看前端日志
docker-compose -f docker-compose.prod.yml logs -f frontend
```

### 步骤13：测试服务
测试服务是否正常工作：
```bash
# 测试后端 API
curl http://localhost:5000/api/health

# 测试前端访问
curl http://localhost/
```

---

## 第三阶段：配置防火墙（如果需要）

### 步骤14：开放端口
如果您的云服务器有防火墙，需要开放端口：

**Ubuntu/Debian (ufw):**
```bash
ufw allow 80/tcp
ufw allow 5000/tcp
ufw reload
```

**CentOS/RHEL (firewalld):**
```bash
firewall-cmd --permanent --add-port=80/tcp
firewall-cmd --permanent --add-port=5000/tcp
firewall-cmd --reload
```

---

## 第四阶段：访问系统

### 步骤15：访问系统
在浏览器中访问您的云服务器：
```
http://your-server-ip
```

例如：
```
http://123.456.789.0
```

---

## 常用运维命令

### 查看服务状态
```bash
cd /opt/library-management
docker-compose -f docker-compose.prod.yml ps
```

### 重启服务
```bash
cd /opt/library-management
docker-compose -f docker-compose.prod.yml restart
```

### 停止服务
```bash
cd /opt/library-management
docker-compose -f docker-compose.prod.yml down
```

### 查看日志
```bash
cd /opt/library-management
docker-compose -f docker-compose.prod.yml logs -f
```

### 更新项目
如果需要更新项目：

1. 本地重新打包并上传：
```bash
# 本地操作
cd d:\TREA_project\FirstTest\my-web-app
tar -czf library-management.tar.gz \
  --exclude='.git' \
  --exclude='__pycache__' \
  --exclude='*.pyc' \
  --exclude='venv' \
  --exclude='.env' \
  --exclude='backend/data/*.db' \
  --exclude='backend/logs/*.log' \
  backend/ frontend/ Dockerfile docker-compose.prod.yml nginx.prod.conf .dockerignore
scp library-management.tar.gz root@your-server-ip:/tmp/
```

2. 云服务器上更新：
```bash
cd /opt/library-management
docker-compose -f docker-compose.prod.yml down
tar -xzf /tmp/library-management.tar.gz -C /opt/library-management
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
```

### 备份数据库
```bash
cd /opt/library-management
cp backend/data/library.db backend/data/library.db.backup.$(date +%Y%m%d_%H%M%S)
```

### 恢复数据库
```bash
cd /opt/library-management
cp backend/data/library.db.backup.YYYYMMDD_HHMMSS backend/data/library.db
docker-compose -f docker-compose.prod.yml restart backend
```

---

## 故障排查

### 问题1：容器无法启动
```bash
# 查看容器日志
docker-compose -f docker-compose.prod.yml logs backend
docker-compose -f docker-compose.prod.yml logs frontend

# 检查端口是否被占用
netstat -tlnp | grep :80
netstat -tlnp | grep :5000
```

### 问题2：无法访问前端
```bash
# 检查 Nginx 配置
docker-compose -f docker-compose.prod.yml exec frontend cat /etc/nginx/conf.d/default.conf

# 检查前端文件
docker-compose -f docker-compose.prod.yml exec frontend ls -la /usr/share/nginx/html
```

### 问题3：API 请求失败
```bash
# 测试后端 API
curl http://localhost:5000/api/health

# 检查后端日志
docker-compose -f docker-compose.prod.yml logs backend
```

### 问题4：数据库权限问题
```bash
# 修复数据库目录权限
chmod -R 777 /opt/library-management/backend/data
docker-compose -f docker-compose.prod.yml restart backend
```

---

## 安全建议

1. **修改默认端口**：建议将默认的 5000 端口改为其他端口
2. **配置 HTTPS**：使用 Let's Encrypt 配置 SSL 证书
3. **限制访问**：使用防火墙限制只允许特定 IP 访问
4. **定期备份**：设置定时任务自动备份数据库
5. **更新系统**：定期更新系统和 Docker 版本

---

## 端口说明

- **80**：前端访问端口（HTTP）
- **5000**：后端 API 端口（仅在 Docker 网络内部访问）

---

## 目录结构

部署后的目录结构：
```
/opt/library-management/
├── backend/
│   ├── app/              # 后端应用代码
│   ├── data/             # 数据库文件
│   ├── logs/             # 日志文件
│   ├── requirements.txt   # Python 依赖
│   └── run.py           # 启动文件
├── frontend/
│   ├── index.html       # 前端页面
│   ├── css/             # 样式文件
│   └── js/              # JavaScript 文件
├── Dockerfile           # 后端 Docker 镜像配置
├── docker-compose.prod.yml  # Docker Compose 配置
└── nginx.prod.conf      # Nginx 配置
```
