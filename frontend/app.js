// API基础URL
const API_BASE_URL = '/api';

// 当前编辑的项目ID
let currentEditId = null;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化页面切换
    initPageSwitching();
    
    // 初始化各页面功能
    initBooksPage();
    initUsersPage();
    initBorrowPage();
    initReturnPage();
    initRenewPage();
    initCurrentBorrowsPage();
    initHistoryBorrowsPage();
    initBorrowRulesPage();
    initOverduePage();
    initTopBooksPage();
    initUserStatsPage();
    initCategoryStatsPage();
    
    // 加载初始数据
    loadBooks();
    loadUsers();
    loadBorrowRules();
});

// 初始化页面切换功能
function initPageSwitching() {
    const menuLinks = document.querySelectorAll('.menu a[data-page]');
    const pages = document.querySelectorAll('.page');
    
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 获取目标页面ID
            const targetPage = this.getAttribute('data-page');
            
            // 隐藏所有页面
            pages.forEach(page => page.classList.remove('active'));
            
            // 显示目标页面
            const pageElement = document.getElementById(targetPage);
            if (pageElement) {
                pageElement.classList.add('active');
            }
            
            // 根据页面加载数据
            switch(targetPage) {
                case 'books-list':
                    loadBooks();
                    break;
                case 'users-list':
                    loadUsers();
                    break;
                case 'current-borrows':
                    loadCurrentBorrows();
                    break;
                case 'history-borrows':
                    loadHistoryBorrows();
                    break;
                case 'borrow-rules':
                    loadBorrowRules();
                    break;
                case 'overdue-records':
                    loadOverdueRecords();
                    break;
                case 'top-books':
                    loadTopBooks();
                    break;
                case 'user-stats':
                    loadUserStats();
                    break;
                case 'category-stats':
                    loadCategoryStats();
                    break;
            }
        });
    });
}

// ========== 图书管理功能 ==========

// 初始化图书页面
function initBooksPage() {
    // 图书表单提交
    const bookForm = document.getElementById('book-form');
    if (bookForm) {
        bookForm.addEventListener('submit', handleBookSubmit);
    }
    
    // 取消图书表单
    const cancelBookForm = document.getElementById('cancel-book-form');
    if (cancelBookForm) {
        cancelBookForm.addEventListener('click', function() {
            bookForm.reset();
            currentEditId = null;
            showPage('books-list');
        });
    }
    
    // 图书搜索
    const searchBooksBtn = document.getElementById('search-books');
    if (searchBooksBtn) {
        searchBooksBtn.addEventListener('click', searchBooks);
    }
    
    // 图书搜索输入框回车
    const bookSearchInput = document.getElementById('book-search');
    if (bookSearchInput) {
        bookSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchBooks();
            }
        });
    }
}

// 加载图书列表
function loadBooks() {
    fetch(`${API_BASE_URL}/books`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('books-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(book => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${book.id}</td>
                    <td>${book.title}</td>
                    <td>${book.author}</td>
                    <td>${book.isbn}</td>
                    <td>${book.publisher}</td>
                    <td>${book.category}</td>
                    <td>${book.total_count}</td>
                    <td>${book.available_count}</td>
                    <td>
                        <button class="btn btn-edit" onclick="editBook(${book.id})">编辑</button>
                        <button class="btn btn-delete" onclick="deleteBook(${book.id})">删除</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading books:', error));
}

// 搜索图书
function searchBooks() {
    const searchTerm = document.getElementById('book-search').value;
    
    fetch(`${API_BASE_URL}/books?title=${encodeURIComponent(searchTerm)}&author=${encodeURIComponent(searchTerm)}&isbn=${encodeURIComponent(searchTerm)}&category=${encodeURIComponent(searchTerm)}`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('books-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(book => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${book.id}</td>
                    <td>${book.title}</td>
                    <td>${book.author}</td>
                    <td>${book.isbn}</td>
                    <td>${book.publisher}</td>
                    <td>${book.category}</td>
                    <td>${book.total_count}</td>
                    <td>${book.available_count}</td>
                    <td>
                        <button class="btn btn-edit" onclick="editBook(${book.id})">编辑</button>
                        <button class="btn btn-delete" onclick="deleteBook(${book.id})">删除</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error searching books:', error));
}

// 处理图书表单提交
function handleBookSubmit(e) {
    e.preventDefault();
    
    const formData = {
        title: document.getElementById('book-title').value,
        author: document.getElementById('book-author').value,
        isbn: document.getElementById('book-isbn').value,
        publisher: document.getElementById('book-publisher').value,
        publish_date: document.getElementById('book-publish-date').value,
        category: document.getElementById('book-category').value,
        total_count: parseInt(document.getElementById('book-total-count').value),
        available_count: parseInt(document.getElementById('book-available-count').value)
    };
    
    let url = `${API_BASE_URL}/books`;
    let method = 'POST';
    
    if (currentEditId) {
        url = `${API_BASE_URL}/books/${currentEditId}`;
        method = 'PUT';
    }
    
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw err; });
        }
        return response.json();
    })
    .then(data => {
        alert(currentEditId ? '图书更新成功' : '图书添加成功');
        document.getElementById('book-form').reset();
        currentEditId = null;
        loadBooks();
        showPage('books-list');
    })
    .catch(error => {
        alert('操作失败: ' + (error.error || '未知错误'));
        console.error('Error handling book:', error);
    });
}

// 编辑图书
function editBook(id) {
    fetch(`${API_BASE_URL}/books/${id}`)
        .then(response => response.json())
        .then(book => {
            document.getElementById('book-title').value = book.title;
            document.getElementById('book-author').value = book.author;
            document.getElementById('book-isbn').value = book.isbn;
            document.getElementById('book-publisher').value = book.publisher;
            document.getElementById('book-publish-date').value = book.publish_date;
            document.getElementById('book-category').value = book.category;
            document.getElementById('book-total-count').value = book.total_count;
            document.getElementById('book-available-count').value = book.available_count;
            
            currentEditId = id;
            showPage('add-book');
        })
        .catch(error => console.error('Error loading book:', error));
}

// 删除图书
function deleteBook(id) {
    if (confirm('确定要删除这本书吗？')) {
        fetch(`${API_BASE_URL}/books/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            alert('图书删除成功');
            loadBooks();
        })
        .catch(error => console.error('Error deleting book:', error));
    }
}

// ========== 用户管理功能 ==========

// 初始化用户页面
function initUsersPage() {
    // 用户表单提交
    const userForm = document.getElementById('user-form');
    if (userForm) {
        userForm.addEventListener('submit', handleUserSubmit);
    }
    
    // 取消用户表单
    const cancelUserForm = document.getElementById('cancel-user-form');
    if (cancelUserForm) {
        cancelUserForm.addEventListener('click', function() {
            userForm.reset();
            currentEditId = null;
            showPage('users-list');
        });
    }
    
    // 用户搜索
    const searchUsersBtn = document.getElementById('search-users');
    if (searchUsersBtn) {
        searchUsersBtn.addEventListener('click', searchUsers);
    }
    
    // 用户搜索输入框回车
    const userSearchInput = document.getElementById('user-search');
    if (userSearchInput) {
        userSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchUsers();
            }
        });
    }
}

// 加载用户列表
function loadUsers() {
    fetch(`${API_BASE_URL}/users`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('users-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(user => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.student_id}</td>
                    <td>${user.contact}</td>
                    <td>${user.user_type === 'student' ? '学生' : '教师'}</td>
                    <td>
                        <button class="btn btn-edit" onclick="editUser(${user.id})">编辑</button>
                        <button class="btn btn-delete" onclick="deleteUser(${user.id})">删除</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading users:', error));
}

// 搜索用户
function searchUsers() {
    const searchTerm = document.getElementById('user-search').value;
    
    fetch(`${API_BASE_URL}/users?name=${encodeURIComponent(searchTerm)}&student_id=${encodeURIComponent(searchTerm)}`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('users-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(user => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.student_id}</td>
                    <td>${user.contact}</td>
                    <td>${user.user_type === 'student' ? '学生' : '教师'}</td>
                    <td>
                        <button class="btn btn-edit" onclick="editUser(${user.id})">编辑</button>
                        <button class="btn btn-delete" onclick="deleteUser(${user.id})">删除</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error searching users:', error));
}

// 处理用户表单提交
function handleUserSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('user-name').value,
        student_id: document.getElementById('user-student-id').value,
        contact: document.getElementById('user-contact').value,
        user_type: document.getElementById('user-type').value
    };
    
    let url = `${API_BASE_URL}/users`;
    let method = 'POST';
    
    if (currentEditId) {
        url = `${API_BASE_URL}/users/${currentEditId}`;
        method = 'PUT';
    }
    
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw err; });
        }
        return response.json();
    })
    .then(data => {
        alert(currentEditId ? '用户更新成功' : '用户添加成功');
        document.getElementById('user-form').reset();
        currentEditId = null;
        loadUsers();
        showPage('users-list');
    })
    .catch(error => {
        alert('操作失败: ' + (error.error || '未知错误'));
        console.error('Error handling user:', error);
    });
}

// 编辑用户
function editUser(id) {
    fetch(`${API_BASE_URL}/users/${id}`)
        .then(response => response.json())
        .then(user => {
            document.getElementById('user-name').value = user.name;
            document.getElementById('user-student-id').value = user.student_id;
            document.getElementById('user-contact').value = user.contact;
            document.getElementById('user-type').value = user.user_type;
            
            currentEditId = id;
            showPage('add-user');
        })
        .catch(error => console.error('Error loading user:', error));
}

// 删除用户
function deleteUser(id) {
    if (confirm('确定要删除这个用户吗？')) {
        fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            alert('用户删除成功');
            loadUsers();
        })
        .catch(error => console.error('Error deleting user:', error));
    }
}

// ========== 借阅管理功能 ==========

// 初始化借阅页面
function initBorrowPage() {
    const borrowForm = document.getElementById('borrow-form');
    if (borrowForm) {
        borrowForm.addEventListener('submit', handleBorrowSubmit);
    }
}

// 处理借阅提交
function handleBorrowSubmit(e) {
    e.preventDefault();
    
    const formData = {
        student_id: document.getElementById('borrow-student-id').value,
        book_id: parseInt(document.getElementById('borrow-book-id').value)
    };
    
    fetch(`${API_BASE_URL}/borrow`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw err; });
        }
        return response.json();
    })
    .then(data => {
        alert('借阅成功');
        document.getElementById('borrow-form').reset();
        loadBooks(); // 更新图书在馆数量
    })
    .catch(error => {
        alert('借阅失败: ' + (error.error || '未知错误'));
        console.error('Error borrowing book:', error);
    });
}

// 初始化归还页面
function initReturnPage() {
    const returnForm = document.getElementById('return-form');
    if (returnForm) {
        returnForm.addEventListener('submit', handleReturnSubmit);
    }
}

// 处理归还提交
function handleReturnSubmit(e) {
    e.preventDefault();
    
    const formData = {
        record_id: parseInt(document.getElementById('return-record-id').value)
    };
    
    fetch(`${API_BASE_URL}/return`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw err; });
        }
        return response.json();
    })
    .then(data => {
        alert('归还成功');
        document.getElementById('return-form').reset();
        loadBooks(); // 更新图书在馆数量
        loadCurrentBorrows(); // 更新当前借阅记录
        loadOverdueRecords(); // 更新逾期记录
    })
    .catch(error => {
        alert('归还失败: ' + (error.error || '未知错误'));
        console.error('Error returning book:', error);
    });
}

// 初始化续借页面
function initRenewPage() {
    const renewForm = document.getElementById('renew-form');
    if (renewForm) {
        renewForm.addEventListener('submit', handleRenewSubmit);
    }
}

// 处理续借提交
function handleRenewSubmit(e) {
    e.preventDefault();
    
    const formData = {
        record_id: parseInt(document.getElementById('renew-record-id').value)
    };
    
    fetch(`${API_BASE_URL}/renew`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw err; });
        }
        return response.json();
    })
    .then(data => {
        alert(`续借成功，新的应还日期: ${data.new_due_date}`);
        document.getElementById('renew-form').reset();
        loadCurrentBorrows(); // 更新当前借阅记录
        loadOverdueRecords(); // 更新逾期记录
    })
    .catch(error => {
        alert('续借失败: ' + (error.error || '未知错误'));
        console.error('Error renewing book:', error);
    });
}

// 初始化当前借阅页面
function initCurrentBorrowsPage() {
    loadCurrentBorrows();
}

// 加载当前借阅记录
function loadCurrentBorrows() {
    fetch(`${API_BASE_URL}/borrow-records/current`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('current-borrows-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(record => {
                const row = document.createElement('tr');
                const statusClass = record.status === 'overdue' ? 'status-overdue' : 'status-borrowed';
                const statusText = record.status === 'overdue' ? '逾期' : '借阅中';
                
                row.innerHTML = `
                    <td>${record.id}</td>
                    <td>${record.name}</td>
                    <td>${record.student_id}</td>
                    <td>${record.title}</td>
                    <td>${record.borrow_date}</td>
                    <td>${record.due_date}</td>
                    <td><span class="status-tag ${statusClass}">${statusText}</span></td>
                    <td>
                        <button class="btn btn-primary" onclick="showReturnForm(${record.id})">归还</button>
                        <button class="btn btn-edit" onclick="showRenewForm(${record.id})">续借</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading current borrows:', error));
}

// 显示归还表单
function showReturnForm(recordId) {
    document.getElementById('return-record-id').value = recordId;
    showPage('return-book');
}

// 显示续借表单
function showRenewForm(recordId) {
    document.getElementById('renew-record-id').value = recordId;
    showPage('renew-book');
}

// 初始化历史借阅页面
function initHistoryBorrowsPage() {
    loadHistoryBorrows();
}

// 加载历史借阅记录
function loadHistoryBorrows() {
    fetch(`${API_BASE_URL}/borrow-records/history`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('history-borrows-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(record => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${record.id}</td>
                    <td>${record.name}</td>
                    <td>${record.student_id}</td>
                    <td>${record.title}</td>
                    <td>${record.borrow_date}</td>
                    <td>${record.due_date}</td>
                    <td>${record.return_date}</td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading history borrows:', error));
}

// ========== 借阅规则管理功能 ==========

// 初始化借阅规则页面
function initBorrowRulesPage() {
    loadBorrowRules();
}

// 加载借阅规则
function loadBorrowRules() {
    fetch(`${API_BASE_URL}/borrow-rules`)
        .then(response => response.json())
        .then(data => {
            const rulesList = document.getElementById('rules-list');
            rulesList.innerHTML = '';
            
            data.forEach(rule => {
                const ruleItem = document.createElement('div');
                ruleItem.className = 'rule-item';
                ruleItem.innerHTML = `
                    <h4>${rule.user_type === 'student' ? '学生' : '教师'}借阅规则</h4>
                    <form class="rule-form">
                        <div class="form-group">
                            <label for="max-days-${rule.id}">最大借阅天数</label>
                            <input type="number" id="max-days-${rule.id}" value="${rule.max_days}" min="1" required>
                        </div>
                        <div class="form-group">
                            <label for="max-count-${rule.id}">最大借阅数量</label>
                            <input type="number" id="max-count-${rule.id}" value="${rule.max_count}" min="1" required>
                        </div>
                        <button type="button" class="btn btn-primary" onclick="updateBorrowRule(${rule.id})">保存</button>
                    </form>
                `;
                rulesList.appendChild(ruleItem);
            });
        })
        .catch(error => console.error('Error loading borrow rules:', error));
}

// 更新借阅规则
function updateBorrowRule(ruleId) {
    const maxDays = parseInt(document.getElementById(`max-days-${ruleId}`).value);
    const maxCount = parseInt(document.getElementById(`max-count-${ruleId}`).value);
    
    fetch(`${API_BASE_URL}/borrow-rules/${ruleId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ max_days: maxDays, max_count: maxCount })
    })
    .then(response => response.json())
    .then(data => {
        alert('借阅规则更新成功');
    })
    .catch(error => console.error('Error updating borrow rule:', error));
}

// ========== 逾期管理功能 ==========

// 初始化逾期页面
function initOverduePage() {
    loadOverdueRecords();
}

// 加载逾期记录
function loadOverdueRecords() {
    fetch(`${API_BASE_URL}/borrow-records/overdue`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('overdue-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(record => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${record.id}</td>
                    <td>${record.name}</td>
                    <td>${record.student_id}</td>
                    <td>${record.title}</td>
                    <td>${record.due_date}</td>
                    <td>${record.overdue_days}</td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading overdue records:', error));
}

// ========== 数据统计功能 ==========

// 初始化借阅排行页面
function initTopBooksPage() {
    loadTopBooks();
}

// 加载借阅排行榜
function loadTopBooks() {
    fetch(`${API_BASE_URL}/stats/top-books`)
        .then(response => response.json())
        .then(data => {
            const topBooksList = document.getElementById('top-books-list');
            topBooksList.innerHTML = '';
            
            data.forEach((book, index) => {
                const statItem = document.createElement('div');
                statItem.className = 'stat-item';
                statItem.innerHTML = `
                    <div class="stat-item-info">
                        <h4>${index + 1}. ${book.title}</h4>
                        <p>作者: ${book.author}</p>
                    </div>
                    <div class="stat-item-count">${book.borrow_count}次</div>
                `;
                topBooksList.appendChild(statItem);
            });
        })
        .catch(error => console.error('Error loading top books:', error));
}

// 初始化用户统计页面
function initUserStatsPage() {
    loadUserStats();
}

// 加载用户统计
function loadUserStats() {
    fetch(`${API_BASE_URL}/stats/user-borrows`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('user-stats-table').querySelector('tbody');
            tbody.innerHTML = '';
            
            data.forEach(user => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.student_id}</td>
                    <td>${user.user_type === 'student' ? '学生' : '教师'}</td>
                    <td>${user.borrow_count}</td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading user stats:', error));
}

// 初始化分类统计页面
function initCategoryStatsPage() {
    loadCategoryStats();
}

// 加载分类统计
function loadCategoryStats() {
    fetch(`${API_BASE_URL}/stats/category-stats`)
        .then(response => response.json())
        .then(data => {
            const categoryStatsList = document.getElementById('category-stats-list');
            categoryStatsList.innerHTML = '';
            
            data.forEach(category => {
                const statItem = document.createElement('div');
                statItem.className = 'stat-item';
                statItem.innerHTML = `
                    <div class="stat-item-info">
                        <h4>${category.category || '未分类'}</h4>
                    </div>
                    <div class="stat-item-count">${category.borrow_count}次</div>
                `;
                categoryStatsList.appendChild(statItem);
            });
        })
        .catch(error => console.error('Error loading category stats:', error));
}

// 显示指定页面
function showPage(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    const pageElement = document.getElementById(pageId);
    if (pageElement) {
        pageElement.classList.add('active');
    }
}
