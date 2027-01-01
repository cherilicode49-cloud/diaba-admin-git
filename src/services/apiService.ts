// API Service for handling all API calls
const API_BASE_URL = 'http://122.170.109.73:8002/api';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statuscode : number
}

class ApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...this.getAuthHeaders(),
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication APIs
  async login(credentials: {
    email: string;
    password: string;
    userType: string;
  }): Promise<ApiResponse> {
    return this.request('/admin/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: any): Promise<ApiResponse> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async verifyToken(): Promise<ApiResponse> {
    return this.request('/auth/verify');
  }

  // Vendor APIs
  async getVendors(): Promise<ApiResponse> {
    return this.request('/vendors');
  }

  async approveVendor(vendorId: string): Promise<ApiResponse> {
    return this.request(`/vendors/${vendorId}/approve`, {
      method: 'PUT',
    });
  }

  async rejectVendor(vendorId: string): Promise<ApiResponse> {
    return this.request(`/vendors/${vendorId}/reject`, {
      method: 'PUT',
    });
  }

  async getVendorDetails(vendorId: string): Promise<ApiResponse> {
    return this.request(`/vendors/${vendorId}`);
  }

  // Category APIs
  async getCategories(): Promise<ApiResponse> {
    return this.request('/categories');
  }

  async createCategory(categoryData: {
    name: string;
    description: string;
    type: 'category' | 'subcategory' | 'supersubcategory';
    parentId?: string;
  }): Promise<ApiResponse> {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async updateCategory(categoryId: string, categoryData: {
    name: string;
    description: string;
  }): Promise<ApiResponse> {
    return this.request(`/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteCategory(categoryId: string): Promise<ApiResponse> {
    return this.request(`/categories/${categoryId}`, {
      method: 'DELETE',
    });
  }

  // Product APIs
  async getProducts(): Promise<ApiResponse> {
    return this.request('/products');
  }

  async updateProductPrice(productId: string, newPrice: number): Promise<ApiResponse> {
    return this.request(`/products/${productId}/price`, {
      method: 'PUT',
      body: JSON.stringify({ price: newPrice }),
    });
  }

  async approveProduct(productId: string): Promise<ApiResponse> {
    return this.request(`/products/${productId}/approve`, {
      method: 'PUT',
    });
  }

  async rejectProduct(productId: string): Promise<ApiResponse> {
    return this.request(`/products/${productId}/reject`, {
      method: 'PUT',
    });
  }

  // Order APIs
  async getOrders(): Promise<ApiResponse> {
    return this.request('/orders');
  }

  async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse> {
    return this.request(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Payment APIs
  async getPayments(): Promise<ApiResponse> {
    return this.request('/payments');
  }

  async updatePaymentStatus(paymentId: string, status: string): Promise<ApiResponse> {
    return this.request(`/payments/${paymentId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Support APIs
  async getSupportTickets(): Promise<ApiResponse> {
    return this.request('/support/tickets');
  }

  async createSupportTicket(ticketData: any): Promise<ApiResponse> {
    return this.request('/support/tickets', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
  }

  async updateTicketStatus(ticketId: string, status: string): Promise<ApiResponse> {
    return this.request(`/support/tickets/${ticketId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Notification APIs
  async getNotifications(): Promise<ApiResponse> {
    return this.request('/notifications');
  }

  async createNotification(notificationData: any): Promise<ApiResponse> {
    return this.request('/notifications', {
      method: 'POST',
      body: JSON.stringify(notificationData),
    });
  }

  async markNotificationAsRead(notificationId: string): Promise<ApiResponse> {
    return this.request(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  }

  // Analytics APIs
  async getDashboardStats(): Promise<ApiResponse> {
    return this.request('/analytics/dashboard');
  }

  async getReportsData(): Promise<ApiResponse> {
    return this.request('/analytics/reports');
  }
}

export const apiService = new ApiService();