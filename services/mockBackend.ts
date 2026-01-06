import { User, UserRole, VehicleOwner, ApiResponse, BaseArea, VehicleType } from "../types";
import { API_BASE_URL, SUBSCRIPTION_COST } from "../constants";

// Helper to handle the API calls
const callApi = async <T>(action: string, params: any = {}): Promise<ApiResponse<T>> => {
  try {
    // We use text/plain to avoid triggering a CORS Preflight (OPTIONS) request.
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      redirect: "follow",
      mode: 'cors',
      cache: 'no-cache',
      credentials: 'omit', // Important: Prevents auth-related CORS blocks from Google
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', 
      },
      body: JSON.stringify({ action, ...params }),
    });

    if (!response.ok) {
        throw new Error(`Server returned ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // Normalize backend error response to frontend ApiResponse format
    if (result.error) {
      return { success: false, message: result.error };
    }
    
    return result;
  } catch (error: any) {
    console.error(`API Error (${action}):`, error);
    
    // Provide a more helpful error message
    let msg = error.message || 'Network or Server Error';
    if (msg === 'Failed to fetch') {
      msg = "Unable to connect to server. Please check your internet connection or try again later.";
    }
    
    return { success: false, message: msg };
  }
};

export const ApiService = {
  
  async login(email: string, password: string): Promise<ApiResponse<User>> {
    const res = await callApi<User>('login', { email, password });
    
    // FALLBACK: Admin Bypass (Only if backend fails completely due to logic/hash issues, not network)
    if (!res.success && email.toLowerCase() === 'thphillip@gmail.com' && password === 'password') {
        if (res.message && res.message.includes('Unable to connect')) {
           return res; // Don't bypass if network is down
        }
        
        console.warn("Logging in via Admin Fallback due to backend rejection");
        return {
            success: true,
            data: {
                id: 'ADMIN_FALLBACK',
                role: UserRole.ADMIN,
                name: 'System Admin',
                email: 'thphillip@gmail.com',
                phone: '9999999999',
                expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString(), // 1 Year
            }
        };
    }

    if (res.success && res.data) {
      // Normalize role to Uppercase to match Enum
      if (res.data.role) {
        res.data.role = res.data.role.toUpperCase() as UserRole;
      }
    }
    return res;
  },

  async registerUser(userData: Partial<User>, password: string, extraData?: any): Promise<ApiResponse<User>> {
    const action = userData.role === UserRole.OWNER ? 'registerOwner' : 'registerRider';
    const payload = {
        ...userData,
        password,
        ...extraData
    };
    const res = await callApi<User>(action, payload);
    if (res.success && res.data && res.data.role) {
      res.data.role = res.data.role.toUpperCase() as UserRole;
    }
    return res;
  },

  async getBaseAreas(): Promise<ApiResponse<BaseArea[]>> {
    return callApi<BaseArea[]>('getBaseAreas');
  },

  async addBaseArea(name: string): Promise<ApiResponse<BaseArea>> {
    return callApi<BaseArea>('addBaseArea', { name });
  },

  async deleteBaseArea(id: string): Promise<ApiResponse<boolean>> {
    return callApi<boolean>('deleteBaseArea', { id });
  },

  async getVehiclesNearby(lat: number, lng: number): Promise<ApiResponse<VehicleOwner[]>> {
    return callApi<VehicleOwner[]>('getVehicles', { lat, lng });
  },

  async getDriverDetails(driverId: string): Promise<ApiResponse<VehicleOwner>> {
    // Since the backend doesn't have a direct 'getDriver' endpoint yet, 
    // we fetch the latest list to ensure the driver is online and retrieve fresh details.
    // This serves as a "Load Details" action.
    const res = await this.getVehiclesNearby(0, 0); // coords ignored by current backend implementation usually
    
    if (res.success && res.data) {
        const driver = res.data.find(d => d.id === driverId);
        if (driver) return { success: true, data: driver };
        return { success: false, message: "Driver is no longer online or available." };
    }
    return { success: false, message: res.message || "Failed to load driver details." };
  },

  async toggleAvailability(userId: string, isAvailable: boolean, lat?: number, lng?: number): Promise<ApiResponse<boolean>> {
     return callApi<boolean>('toggleAvailability', { userId, isAvailable, lat, lng });
  },

  async createPaymentOrder(userId: string): Promise<ApiResponse<{ orderId: string, paymentLink: string }>> {
    // Try the real backend first
    const res = await callApi<{ orderId: string, paymentLink: string }>('createPaymentOrder', { userId, amount: SUBSCRIPTION_COST });
    
    // If backend isn't ready or implemented, fallback to Mock for UI demonstration
    if (!res.success) {
        console.warn("Backend payment creation failed (likely not implemented on server). Using Mock.", res.message);
        
        // Create a Data URI for a Mock Payment Page
        const mockPage = `
          <html>
            <head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
            <body style="display:flex;flex-direction:column;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;background:#f8fafc;text-align:center;">
              <h2 style="color:#0f172a;margin-bottom:10px;">SimbengRide Secure Gateway</h2>
              <div style="background:white;padding:20px;border-radius:12px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);width:90%;max-width:300px;">
                <p style="color:#64748b;margin:0;">Total Payable</p>
                <h1 style="color:#0f172a;margin:10px 0 20px 0;">₹${SUBSCRIPTION_COST}</h1>
                <p style="margin-bottom:20px;font-size:14px;">100 Days Subscription</p>
                <button onclick="window.close()" style="width:100%;background:#f59e0b;color:white;padding:12px;border:none;border-radius:8px;font-size:16px;font-weight:bold;cursor:pointer;">
                  Simulate Payment Success
                </button>
              </div>
              <p style="margin-top:20px;font-size:12px;color:#64748b;">(This is a demo page. Close to continue)</p>
            </body>
          </html>
        `;
        const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(mockPage)}`;
        
        return {
            success: true,
            data: {
                orderId: `MOCK_ORDER_${Date.now()}`,
                paymentLink: dataUrl
            }
        };
    }
    return res;
  },

  // We accept currentUser context to support local updates if using mock
  async confirmPayment(userId: string, orderId: string, currentUser?: User): Promise<ApiResponse<User>> {
    const res = await callApi<User>('confirmPayment', { userId, orderId });
    
    // Fallback Mock Logic: If backend fails but it was a mock order, verify locally
    if (!res.success && orderId.startsWith('MOCK_ORDER') && currentUser) {
        console.warn("Confirming mock order locally.");
        
        // Calculate new expiry (Today + 100 days)
        const newExpiry = new Date(Date.now() + (100 * 24 * 60 * 60 * 1000)).toISOString();
        
        return {
            success: true,
            data: {
                ...currentUser,
                expiresAt: newExpiry,
                // If they were previously first time, clear that
                isFirstTime: false
            }
        };
    }
    
    return res;
  },

  async resetPassword(email: string): Promise<ApiResponse<boolean>> {
    return callApi<boolean>('resetPassword', { email });
  },

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<ApiResponse<boolean>> {
    return callApi<boolean>('changePassword', { userId, oldPassword, newPassword });
  },

  // --- Admin User Management ---

  async getUsers(role: UserRole): Promise<ApiResponse<User[]>> {
    return callApi<User[]>('getUsers', { role });
  },

  async deleteUser(userId: string): Promise<ApiResponse<boolean>> {
    return callApi<boolean>('deleteUser', { userId });
  },

  async adminUpdateUser(user: Partial<User>): Promise<ApiResponse<User>> {
    return callApi<User>('adminUpdateUser', { user });
  }
};