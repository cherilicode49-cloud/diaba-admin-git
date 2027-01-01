import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiService } from "@/services/apiService";
import { clearAuthTokens } from "@/config/api.config";

interface User {
  id: string;
  email: string;
  role: "admin" | "vendor" | "customer" | "subadmin";
  name?: string;
  company_name?: string;
  status?: "pending" | "approved" | "rejected";
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (userData: RegisterData) => any;
  checkAuth: () => Promise<void>;
}

interface LoginCredentials {
  email: string;
  password: string;
  userType: "admin" | "vendor" | "customer" | "subadmin";
}

interface RegisterData {
  email: string;
  password: string;
  companyName: string;
  // Add other registration fields as needed
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  console.log(user, "dsfdsfds");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Check for existing token on app start
  useEffect(() => {
    checkAuth();
  }, []);

  // const checkAuth = async () => {
  //   console.log("sfdsfsfe")
  //   try {
  //   console.log("sfdsfsfe1")

  //     setLoading(true);
  //     const token = localStorage.getItem('data');
  //         console.log( token,"sfdsfsfe4")
  //     if (!token) {
  //       setLoading(false);
  //       return;
  //     }

  //     // Verify token with API
  //     // const response = await apiService.verifyToken();

  //     // if (response.success) {
  //     //   setUser(response.user);
  //     //   // Redirect to appropriate dashboard based on role
  //     //   const dashboardPath = `/dashboard/${response.user.role}`;
  //     //   if (window.location.pathname === '/' || window.location.pathname.startsWith('/login')) {
  //     //     navigate(dashboardPath);
  //     //   }
  //     // } else {
  //     //   localStorage.removeItem('authToken');
  //     //   setUser(null);
  //     // }
  //   } catch (error) {
  //   console.log("sfdsfsfe2")

  //     console.error('Auth check failed:', error);
  //     localStorage.removeItem('data');
  //     setUser(null);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // Update the checkAuth function in AuthContext.tsx
  const checkAuth = async () => {
    // try {
    //   setLoading(true);
    //   const storedData = sessionStorage.getItem("data");

    //   if (!storedData) {
    //     setLoading(false);
    //     return;
    //   }

    //   const parsedData = JSON.parse(storedData);

    //   // Add token verification API call if needed
    //   // const response = await apiService.verifyToken(parsedData.token);

    //   // For now, we'll just use the stored data
    //   if (parsedData) {
    //     setUser(parsedData);

    //     // Redirect to dashboard if on login page
    //     const isOnAuthPage = ["/", "/login", "/register"].includes(
    //       window.location.pathname
    //     );
    //     if (isOnAuthPage) {
    //       navigate(`/dashboard/${parsedData.role}`);
    //     }
    //   }
    // } catch (error) {
    //   console.error("Auth check failed:", error);
    //   sessionStorage.removeItem("data");
    //   setUser(null);
    //   navigate("/");
    // } finally {
    //   setLoading(false);
    // }
  };
  const login = async (credentials: LoginCredentials) => {
    try {
      setLoading(true);
      const response = await apiService.login(credentials);
      console.log(response, "dfsfsdfsdf");
      if (response.statuscode == 200) {
        // const { user, token } = response.data;
        console.log(response?.data, "dfsfsdfsdf2");

        // Store token
        localStorage.setItem("data", JSON.stringify(response?.data));

        // Set user state
        setUser(response?.data);

        // Navigate to appropriate dashboard
        // const dashboardPath = `/dashboard/${response?.data?.role}`;
        // navigate(dashboardPath);

        // After successful login

        const from =
          location.state?.from?.pathname ||
          `/dashboard/${response?.data?.role}`;
        navigate(from, { replace: true });
      } else {
        console.log(response, "dfsfsdfsdf3");
        throw new Error(response.message || "Login failed");
      }
    } catch (error) {
      // console.log(response, "dfsfsdfsdf4");
      console.error("Login failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      setLoading(true);
      const response = await apiService.register(userData);

      if (response.success) {
        // Registration successful, redirect to login
        navigate("/login/vendor");
        return response;
      } else {
        throw new Error(response.message || "Registration failed");
      }
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearAuthTokens();
    setUser(null);
    navigate("/");
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    register,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
