import * as api from './api.js';

export const booksAPI = {
    async getAll(filters = {}) {
        return api.get('/books', filters);
    },

    async getById(id) {
        return api.get(`/books/${id}`);
    },

    async create(data) {
        return api.post('/books', data);
    },

    async update(id, data) {
        return api.put(`/books/${id}`, data);
    },

    async delete(id) {
        return api.del(`/books/${id}`);
    }
};

export const usersAPI = {
    async getAll(filters = {}) {
        return api.get('/users', filters);
    },

    async getById(id) {
        return api.get(`/users/${id}`);
    },

    async create(data) {
        return api.post('/users', data);
    },

    async update(id, data) {
        return api.put(`/users/${id}`, data);
    },

    async delete(id) {
        return api.del(`/users/${id}`);
    }
};

export const borrowAPI = {
    async getRules() {
        return api.get('/borrow/rules');
    },

    async updateRule(id, data) {
        return api.put(`/borrow/rules/${id}`, data);
    },

    async borrowBook(studentId, bookId) {
        return api.post('/borrow', { student_id: studentId, book_id: bookId });
    },

    async returnBook(recordId) {
        return api.post('/borrow/return', { record_id: recordId });
    },

    async renewBook(recordId) {
        return api.post('/borrow/renew', { record_id: recordId });
    },

    async getCurrentRecords() {
        return api.get('/borrow/records/current');
    },

    async getHistoryRecords() {
        return api.get('/borrow/records/history');
    },

    async getOverdueRecords() {
        return api.get('/borrow/records/overdue');
    }
};

export const statsAPI = {
    async getTopBooks(limit = 10) {
        return api.get('/stats/top-books', { limit });
    },

    async getUserBorrowStats() {
        return api.get('/stats/user-borrows');
    },

    async getCategoryStats() {
        return api.get('/stats/category-stats');
    }
};
