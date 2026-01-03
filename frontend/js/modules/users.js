import { usersAPI } from './services.js';
import { showNotification, confirmAction } from './utils.js';

let currentEditId = null;

export function initUsersPage() {
    const userForm = document.getElementById('user-form');
    if (userForm) {
        userForm.addEventListener('submit', handleUserSubmit);
    }
    
    const cancelUserForm = document.getElementById('cancel-user-form');
    if (cancelUserForm) {
        cancelUserForm.addEventListener('click', () => {
            userForm.reset();
            currentEditId = null;
            showPage('users-list');
        });
    }
    
    const searchUsersBtn = document.getElementById('search-users');
    if (searchUsersBtn) {
        searchUsersBtn.addEventListener('click', searchUsers);
    }
    
    const userSearchInput = document.getElementById('user-search');
    if (userSearchInput) {
        userSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchUsers();
            }
        });
    }
}

export async function loadUsers() {
    try {
        const users = await usersAPI.getAll();
        renderUsersTable(users);
    } catch (error) {
        showNotification('加载用户列表失败: ' + error.message, 'error');
    }
}

async function searchUsers() {
    const searchTerm = document.getElementById('user-search').value;
    
    try {
        const users = await usersAPI.getAll({
            name: searchTerm,
            student_id: searchTerm
        });
        const safeUsers = Array.isArray(users) ? users : [];
        renderUsersTable(safeUsers);
    } catch (error) {
        showNotification('搜索失败: ' + error.message, 'error');
    }
}

function renderUsersTable(users) {
    const tbody = document.getElementById('users-table').querySelector('tbody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.student_id}</td>
            <td>${user.contact || '-'}</td>
            <td>${user.user_type === 'student' ? '学生' : '教师'}</td>
            <td>
                <button class="btn btn-edit" data-action="edit" data-id="${user.id}">编辑</button>
                <button class="btn btn-delete" data-action="delete" data-id="${user.id}">删除</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', handleUserAction);
    });
}

async function handleUserAction(e) {
    const action = e.target.dataset.action;
    const userId = parseInt(e.target.dataset.id);
    
    if (action === 'edit') {
        await editUser(userId);
    } else if (action === 'delete') {
        await deleteUser(userId);
    }
}

async function handleUserSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('user-name').value.trim();
    const studentId = document.getElementById('user-student-id').value.trim();
    const contact = document.getElementById('user-contact').value.trim();
    const userType = document.getElementById('user-type').value;
    
    if (!name) {
        showNotification('姓名不能为空', 'error');
        return;
    }
    
    if (!studentId) {
        showNotification('学号/工号不能为空', 'error');
        return;
    }
    
    if (userType !== 'student' && userType !== 'teacher') {
        showNotification('用户类型必须是学生或教师', 'error');
        return;
    }
    
    const formData = {
        name: name,
        student_id: studentId,
        contact: contact,
        user_type: userType
    };
    
    try {
        if (currentEditId) {
            await usersAPI.update(currentEditId, formData);
            showNotification('用户更新成功', 'success');
        } else {
            await usersAPI.create(formData);
            showNotification('用户添加成功', 'success');
        }
        
        document.getElementById('user-form').reset();
        currentEditId = null;
        loadUsers();
        showPage('users-list');
    } catch (error) {
        showNotification('操作失败: ' + error.message, 'error');
    }
}

async function editUser(id) {
    try {
        const user = await usersAPI.getById(id);
        
        document.getElementById('user-name').value = user.name;
        document.getElementById('user-student-id').value = user.student_id;
        document.getElementById('user-contact').value = user.contact || '';
        document.getElementById('user-type').value = user.user_type;
        
        currentEditId = id;
        showPage('add-user');
    } catch (error) {
        showNotification('加载用户信息失败: ' + error.message, 'error');
    }
}

async function deleteUser(id) {
    const confirmed = await confirmAction('确定要删除这个用户吗？');
    
    if (confirmed) {
        try {
            await usersAPI.delete(id);
            showNotification('用户删除成功', 'success');
            loadUsers();
        } catch (error) {
            showNotification('删除失败: ' + error.message, 'error');
        }
    }
}
