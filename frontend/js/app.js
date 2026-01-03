import * as booksModule from './modules/books.js';
import * as usersModule from './modules/users.js';
import * as borrowModule from './modules/borrow.js';
import * as statsModule from './modules/stats.js';

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    document.getElementById(pageId).classList.add('active');
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[data-page="${pageId}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
}

function initNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.dataset.page;
            showPage(pageId);
            
            switch(pageId) {
                case 'books-list':
                    booksModule.loadBooks();
                    break;
                case 'users-list':
                    usersModule.loadUsers();
                    break;
                case 'borrow-book':
                    break;
                case 'return-book':
                    break;
                case 'renew-book':
                    break;
                case 'current-borrows':
                    borrowModule.loadCurrentBorrows();
                    break;
                case 'history-borrows':
                    borrowModule.loadHistoryBorrows();
                    break;
                case 'overdue-records':
                    borrowModule.loadOverdueRecords();
                    break;
                case 'borrow-rules':
                    borrowModule.loadBorrowRules();
                    break;
                case 'stats':
                    statsModule.loadTopBooks();
                    statsModule.loadUserStats();
                    statsModule.loadCategoryStats();
                    break;
            }
        });
    });
}

function initApp() {
    initNavigation();
    booksModule.initBooksPage();
    usersModule.initUsersPage();
    borrowModule.initBorrowPage();
    borrowModule.initReturnPage();
    borrowModule.initRenewPage();
    
    showPage('books-list');
    booksModule.loadBooks();
}

document.addEventListener('DOMContentLoaded', initApp);

window.showPage = showPage;
