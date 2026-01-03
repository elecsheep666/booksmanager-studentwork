import { borrowAPI } from './services.js';
import { showNotification, getStatusBadge } from './utils.js';

export function initBorrowPage() {
    const borrowForm = document.getElementById('borrow-form');
    if (borrowForm) {
        borrowForm.addEventListener('submit', handleBorrowSubmit);
    }
}

async function handleBorrowSubmit(e) {
    e.preventDefault();
    
    const studentId = document.getElementById('borrow-student-id').value;
    const bookId = parseInt(document.getElementById('borrow-book-id').value);
    
    try {
        await borrowAPI.borrowBook(studentId, bookId);
        showNotification('借阅成功', 'success');
        document.getElementById('borrow-form').reset();
    } catch (error) {
        showNotification('借阅失败: ' + error.message, 'error');
    }
}

export function initReturnPage() {
    const returnForm = document.getElementById('return-form');
    if (returnForm) {
        returnForm.addEventListener('submit', handleReturnSubmit);
    }
}

async function handleReturnSubmit(e) {
    e.preventDefault();
    
    const recordId = parseInt(document.getElementById('return-record-id').value);
    
    try {
        await borrowAPI.returnBook(recordId);
        showNotification('归还成功', 'success');
        document.getElementById('return-form').reset();
    } catch (error) {
        showNotification('归还失败: ' + error.message, 'error');
    }
}

export function initRenewPage() {
    const renewForm = document.getElementById('renew-form');
    if (renewForm) {
        renewForm.addEventListener('submit', handleRenewSubmit);
    }
}

async function handleRenewSubmit(e) {
    e.preventDefault();
    
    const recordId = parseInt(document.getElementById('renew-record-id').value);
    
    try {
        const result = await borrowAPI.renewBook(recordId);
        showNotification(`续借成功，新的应还日期: ${result.new_due_date}`, 'success');
        document.getElementById('renew-form').reset();
    } catch (error) {
        showNotification('续借失败: ' + error.message, 'error');
    }
}

export async function loadCurrentBorrows() {
    try {
        const records = await borrowAPI.getCurrentRecords();
        renderCurrentBorrowsTable(records);
    } catch (error) {
        showNotification('加载当前借阅记录失败: ' + error.message, 'error');
    }
}

function renderCurrentBorrowsTable(records) {
    const tbody = document.getElementById('current-borrows-table').querySelector('tbody');
    tbody.innerHTML = '';
    
    records.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${record.id}</td>
            <td>${record.name}</td>
            <td>${record.student_id}</td>
            <td>${record.title}</td>
            <td>${record.borrow_date}</td>
            <td>${record.due_date}</td>
            <td>${getStatusBadge(record.status)}</td>
            <td>
                <button class="btn btn-primary" data-action="return" data-id="${record.id}">归还</button>
                <button class="btn btn-edit" data-action="renew" data-id="${record.id}">续借</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', handleBorrowRecordAction);
    });
}

async function handleBorrowRecordAction(e) {
    const action = e.target.dataset.action;
    const recordId = parseInt(e.target.dataset.id);
    
    if (action === 'return') {
        document.getElementById('return-record-id').value = recordId;
        showPage('return-book');
    } else if (action === 'renew') {
        document.getElementById('renew-record-id').value = recordId;
        showPage('renew-book');
    }
}

export async function loadHistoryBorrows() {
    try {
        const records = await borrowAPI.getHistoryRecords();
        renderHistoryBorrowsTable(records);
    } catch (error) {
        showNotification('加载历史借阅记录失败: ' + error.message, 'error');
    }
}

function renderHistoryBorrowsTable(records) {
    const tbody = document.getElementById('history-borrows-table').querySelector('tbody');
    tbody.innerHTML = '';
    
    records.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${record.id}</td>
            <td>${record.name}</td>
            <td>${record.student_id}</td>
            <td>${record.title}</td>
            <td>${record.borrow_date}</td>
            <td>${record.due_date}</td>
            <td>${record.return_date || '-'}</td>
        `;
        tbody.appendChild(row);
    });
}

export async function loadOverdueRecords() {
    try {
        const records = await borrowAPI.getOverdueRecords();
        renderOverdueTable(records);
    } catch (error) {
        showNotification('加载逾期记录失败: ' + error.message, 'error');
    }
}

function renderOverdueTable(records) {
    const tbody = document.getElementById('overdue-table').querySelector('tbody');
    tbody.innerHTML = '';
    
    records.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${record.id}</td>
            <td>${record.name}</td>
            <td>${record.student_id}</td>
            <td>${record.title}</td>
            <td>${record.due_date}</td>
            <td class="overdue-days">${record.overdue_days} 天</td>
        `;
        tbody.appendChild(row);
    });
}

export async function loadBorrowRules() {
    try {
        const rules = await borrowAPI.getRules();
        const safeRules = Array.isArray(rules) ? rules : [];
        renderBorrowRules(safeRules);
    } catch (error) {
        showNotification('加载借阅规则失败: ' + error.message, 'error');
    }
}

function renderBorrowRules(rules) {
    const rulesContainer = document.getElementById('rules-list');
    rulesContainer.innerHTML = '';
    
    rules.forEach(rule => {
        const ruleItem = document.createElement('div');
        ruleItem.className = 'rule-item';
        ruleItem.innerHTML = `
            <h4>${rule.user_type === 'student' ? '学生' : '教师'}借阅规则</h4>
            <form class="rule-form" data-rule-id="${rule.id}">
                <div class="form-group">
                    <label>最大借阅天数</label>
                    <input type="number" name="max_days" value="${rule.max_days}" min="1" required>
                </div>
                <div class="form-group">
                    <label>最大借阅数量</label>
                    <input type="number" name="max_count" value="${rule.max_count}" min="1" required>
                </div>
                <button type="submit" class="btn btn-primary">更新</button>
            </form>
        `;
        rulesContainer.appendChild(ruleItem);
    });
    
    rulesContainer.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', handleRuleUpdate);
    });
}

async function handleRuleUpdate(e) {
    e.preventDefault();
    
    const ruleId = parseInt(e.target.dataset.ruleId);
    const formData = new FormData(e.target);
    
    const data = {
        max_days: parseInt(formData.get('max_days')),
        max_count: parseInt(formData.get('max_count'))
    };
    
    try {
        await borrowAPI.updateRule(ruleId, data);
        showNotification('借阅规则更新成功', 'success');
    } catch (error) {
        showNotification('更新失败: ' + error.message, 'error');
    }
}
