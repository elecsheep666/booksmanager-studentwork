const API_BASE_URL = '/api';

class APIError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

async function handleResponse(response) {
    if (!response.ok) {
        const data = await response.json();
        throw new APIError(data.error || '请求失败', response.status);
    }
    return response.json();
}

export async function get(url, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const fullUrl = queryString ? `${API_BASE_URL}${url}?${queryString}` : `${API_BASE_URL}${url}`;
    
    const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });
    
    return handleResponse(response);
}

export async function post(url, data) {
    const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    
    return handleResponse(response);
}

export async function put(url, data) {
    const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    
    return handleResponse(response);
}

export async function del(url) {
    const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        }
    });
    
    return handleResponse(response);
}
