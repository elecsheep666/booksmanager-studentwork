export function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

export function showModal(content) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modal-body');
    
    modalBody.innerHTML = content;
    modal.classList.add('active');
    
    return new Promise((resolve) => {
        const closeBtn = modal.querySelector('.close');
        const closeModal = () => {
            modal.classList.remove('active');
            closeBtn.removeEventListener('click', closeModal);
            modal.removeEventListener('click', handleOutsideClick);
            resolve();
        };
        
        const handleOutsideClick = (e) => {
            if (e.target === modal) {
                closeModal();
            }
        };
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', handleOutsideClick);
    });
}

export function confirmAction(message) {
    return new Promise((resolve) => {
        const content = `
            <p>${message}</p>
            <div class="modal-actions">
                <button class="btn btn-confirm" id="confirm-yes">确认</button>
                <button class="btn btn-cancel" id="confirm-no">取消</button>
            </div>
        `;
        
        showModal(content).then(() => {
            resolve(false);
        });
        
        setTimeout(() => {
            const yesBtn = document.getElementById('confirm-yes');
            const noBtn = document.getElementById('confirm-no');
            
            yesBtn.addEventListener('click', () => {
                document.getElementById('modal').classList.remove('active');
                resolve(true);
            });
            
            noBtn.addEventListener('click', () => {
                document.getElementById('modal').classList.remove('active');
                resolve(false);
            });
        }, 100);
    });
}

export function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
}

export function getStatusBadge(status) {
    const statusMap = {
        'borrowed': '<span class="status-tag status-borrowed">借阅中</span>',
        'returned': '<span class="status-tag status-returned">已归还</span>',
        'overdue': '<span class="status-tag status-overdue">逾期</span>'
    };
    return statusMap[status] || status;
}
