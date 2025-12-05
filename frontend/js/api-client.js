const API_BASE_URL = 'http://localhost:3000';

class ApiClient {
    static getAccessToken() {
        return localStorage.getItem('accessToken');
    }

    static setAccessToken(token) {
        localStorage.setItem('accessToken', token);
    }

    static clearAccessToken() {
        localStorage.removeItem('accessToken');
    }

    static async request(endpoint, method = 'GET', data = null) {
        const headers = {
            'Content-Type': 'application/json',
        };

        const token = this.getAccessToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers,
        };

        if (data) {
            config.body = JSON.stringify(data);
        }

        // Include credentials for cookies (refreshToken)
        config.credentials = 'include';

        try {
            let response = await fetch(`${API_BASE_URL}${endpoint}`, config);

            // Handle 401 Unauthorized (Token expired?)
            if (response.status === 401 && endpoint !== '/auth/student/login' && endpoint !== '/auth/librarian/login') {
                // Try to refresh token
                const refreshSuccess = await this.refreshToken();
                if (refreshSuccess) {
                    // Retry original request with new token
                    headers['Authorization'] = `Bearer ${this.getAccessToken()}`;
                    response = await fetch(`${API_BASE_URL}${endpoint}`, config);
                } else {
                    this.logout();
                    return null;
                }
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    static async refreshToken() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                this.setAccessToken(data.accessToken);
                return true;
            }
        } catch (e) {
            console.error('Refresh token failed', e);
        }
        return false;
    }

    static async login(role, email, password) {
        const endpoint = role === 'librarian' ? '/auth/librarian/login' : '/auth/student/login';
        try {
            const data = await this.request(endpoint, 'POST', { email, password });
            if (data && data.accessToken) {
                this.setAccessToken(data.accessToken);
                // Store role for simple redirect logic
                localStorage.setItem('userRole', role);
                return true;
            }
        } catch (e) {
            alert('Login failed: ' + e.message);
        }
        return false;
    }

    static logout() {
        this.clearAccessToken();
        localStorage.removeItem('userRole');
        // Call logout endpoint to clear cookie
        fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
        window.location.href = 'index.html';
    }
}
