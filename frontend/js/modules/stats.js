import { statsAPI } from './services.js';
import { showNotification } from './utils.js';

export async function loadTopBooks() {
    try {
        const stats = await statsAPI.getTopBooks(10);
        const safeStats = Array.isArray(stats) ? stats : [];
        renderTopBooksList(safeStats);
    } catch (error) {
        showNotification('加载借阅排行失败: ' + error.message, 'error');
    }
}

function renderTopBooksList(stats) {
    const listContainer = document.getElementById('top-books-list');
    listContainer.innerHTML = '';
    
    stats.forEach((stat, index) => {
        const item = document.createElement('div');
        item.className = 'stat-item';
        item.innerHTML = `
            <div class="stat-item-info">
                <h4>#${index + 1} ${stat.title}</h4>
                <p>作者: ${stat.author}</p>
            </div>
            <div class="stat-item-count">${stat.borrow_count} 次</div>
        `;
        listContainer.appendChild(item);
    });
}

export async function loadUserStats() {
    try {
        const stats = await statsAPI.getUserBorrowStats();
        renderUserStatsTable(stats);
    } catch (error) {
        showNotification('加载用户统计失败: ' + error.message, 'error');
    }
}

function renderUserStatsTable(stats) {
    const tbody = document.getElementById('user-stats-table').querySelector('tbody');
    tbody.innerHTML = '';
    
    stats.forEach(stat => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${stat.id}</td>
            <td>${stat.name}</td>
            <td>${stat.student_id}</td>
            <td>${stat.user_type === 'student' ? '学生' : '教师'}</td>
            <td>${stat.borrow_count}</td>
        `;
        tbody.appendChild(row);
    });
}

export async function loadCategoryStats() {
    try {
        const stats = await statsAPI.getCategoryStats();
        renderCategoryStatsList(stats);
    } catch (error) {
        showNotification('加载分类统计失败: ' + error.message, 'error');
    }
}

function renderCategoryStatsList(stats) {
    const listContainer = document.getElementById('category-stats-list');
    listContainer.innerHTML = '';
    
    stats.forEach(stat => {
        const item = document.createElement('div');
        item.className = 'stat-item';
        item.innerHTML = `
            <div class="stat-item-info">
                <h4>${stat.category || '未分类'}</h4>
            </div>
            <div class="stat-item-count">${stat.borrow_count} 次</div>
        `;
        listContainer.appendChild(item);
    });
}
