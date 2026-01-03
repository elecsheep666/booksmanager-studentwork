import { booksAPI } from './services.js';
import { showNotification, confirmAction, getStatusBadge } from './utils.js';

let currentEditId = null;

export function initBooksPage() {
    const bookForm = document.getElementById('book-form');
    if (bookForm) {
        bookForm.addEventListener('submit', handleBookSubmit);
    }
    
    const cancelBookForm = document.getElementById('cancel-book-form');
    if (cancelBookForm) {
        cancelBookForm.addEventListener('click', () => {
            bookForm.reset();
            currentEditId = null;
            showPage('books-list');
        });
    }
    
    const searchBooksBtn = document.getElementById('search-books');
    if (searchBooksBtn) {
        searchBooksBtn.addEventListener('click', searchBooks);
    }
    
    const bookSearchInput = document.getElementById('book-search');
    if (bookSearchInput) {
        bookSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchBooks();
            }
        });
    }
}

export async function loadBooks() {
    try {
        const books = await booksAPI.getAll();
        const safeBooks = Array.isArray(books) ? books : [];
        renderBooksTable(safeBooks);
    } catch (error) {
        showNotification('加载图书列表失败: ' + error.message, 'error');
    }
}

async function searchBooks() {
    const searchTerm = document.getElementById('book-search').value;
    
    try {
        const books = await booksAPI.getAll({
            title: searchTerm,
            author: searchTerm,
            isbn: searchTerm,
            category: searchTerm
        });
        renderBooksTable(books);
    } catch (error) {
        showNotification('搜索失败: ' + error.message, 'error');
    }
}

function renderBooksTable(books) {
    const tbody = document.getElementById('books-table').querySelector('tbody');
    tbody.innerHTML = '';
    
    books.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.id}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.isbn}</td>
            <td>${book.publisher || '-'}</td>
            <td>${book.category || '-'}</td>
            <td>${book.total_count}</td>
            <td>${book.available_count}</td>
            <td>
                <button class="btn btn-edit" data-action="edit" data-id="${book.id}">编辑</button>
                <button class="btn btn-delete" data-action="delete" data-id="${book.id}">删除</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', handleBookAction);
    });
}

async function handleBookAction(e) {
    const action = e.target.dataset.action;
    const bookId = parseInt(e.target.dataset.id);
    
    if (action === 'edit') {
        await editBook(bookId);
    } else if (action === 'delete') {
        await deleteBook(bookId);
    }
}

async function handleBookSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();
    const isbn = document.getElementById('book-isbn').value.trim();
    const publisher = document.getElementById('book-publisher').value.trim();
    const publishDate = document.getElementById('book-publish-date').value;
    const category = document.getElementById('book-category').value.trim();
    const totalCount = parseInt(document.getElementById('book-total-count').value);
    const availableCount = parseInt(document.getElementById('book-available-count').value);
    
    if (!title) {
        showNotification('书名不能为空', 'error');
        return;
    }
    
    if (!author) {
        showNotification('作者不能为空', 'error');
        return;
    }
    
    if (!isbn) {
        showNotification('ISBN不能为空', 'error');
        return;
    }
    
    const isbnClean = isbn.replace(/[-\s]/g, '');
    if (isbnClean.length !== 10 && isbnClean.length !== 13) {
        showNotification('ISBN格式不正确，应为10位或13位数字（例如：9787111111111）', 'error');
        return;
    }
    
    if (!/^\d+$/.test(isbnClean)) {
        showNotification('ISBN只能包含数字', 'error');
        return;
    }
    
    if (!totalCount || totalCount <= 0) {
        showNotification('总数量必须大于0', 'error');
        return;
    }
    
    if (isNaN(availableCount) || availableCount < 0) {
        showNotification('在馆数量不能为负数', 'error');
        return;
    }
    
    if (availableCount > totalCount) {
        showNotification('在馆数量不能大于总数量', 'error');
        return;
    }
    
    if (publishDate) {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(publishDate)) {
            showNotification('出版日期格式不正确，应为YYYY-MM-DD（例如：2024-01-01）', 'error');
            return;
        }
    }
    
    const formData = {
        title: title,
        author: author,
        isbn: isbnClean,
        publisher: publisher,
        publish_date: publishDate,
        category: category,
        total_count: totalCount,
        available_count: availableCount
    };
    
    try {
        if (currentEditId) {
            await booksAPI.update(currentEditId, formData);
            showNotification('图书更新成功', 'success');
        } else {
            await booksAPI.create(formData);
            showNotification('图书添加成功', 'success');
        }
        
        document.getElementById('book-form').reset();
        currentEditId = null;
        loadBooks();
        showPage('books-list');
    } catch (error) {
        showNotification('操作失败: ' + error.message, 'error');
    }
}

async function editBook(id) {
    try {
        const book = await booksAPI.getById(id);
        
        document.getElementById('book-title').value = book.title;
        document.getElementById('book-author').value = book.author;
        document.getElementById('book-isbn').value = book.isbn;
        document.getElementById('book-publisher').value = book.publisher || '';
        document.getElementById('book-publish-date').value = book.publish_date || '';
        document.getElementById('book-category').value = book.category || '';
        document.getElementById('book-total-count').value = book.total_count;
        document.getElementById('book-available-count').value = book.available_count;
        
        currentEditId = id;
        showPage('add-book');
    } catch (error) {
        showNotification('加载图书信息失败: ' + error.message, 'error');
    }
}

async function deleteBook(id) {
    const confirmed = await confirmAction('确定要删除这本书吗？');
    
    if (confirmed) {
        try {
            await booksAPI.delete(id);
            showNotification('图书删除成功', 'success');
            loadBooks();
        } catch (error) {
            showNotification('删除失败: ' + error.message, 'error');
        }
    }
}
