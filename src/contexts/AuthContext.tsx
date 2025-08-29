'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiClient } from '@/lib/api';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;
  avatar?: string;
}

interface ServiceProvider {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  businessType: string;
  avatar?: string;
}

interface AuthContextType {
  // User authentication
  user: User | null;
  userToken: string | null;
  isUserLoading: boolean;
  loginUser: (email: string, password: string) => Promise<void>;
  signupUser: (userData: any) => Promise<void>;
  logoutUser: () => void;
  
  // Service provider authentication
  serviceProvider: ServiceProvider | null;
  serviceProviderToken: string | null;
  isServiceProviderLoading: boolean;
  loginServiceProvider: (email: string, password: string) => Promise<void>;
  signupServiceProvider: (providerData: any) => Promise<void>;
  logoutServiceProvider: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // User state
  const [user, setUser] = useState<User | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  
  // Service provider state
  const [serviceProvider, setServiceProvider] = useState<ServiceProvider | null>(null);
  const [serviceProviderToken, setServiceProviderToken] = useState<string | null>(null);
  const [isServiceProviderLoading, setIsServiceProviderLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = () => {
      // Check user token
      const storedUserToken = localStorage.getItem('userToken');
      const storedUser = localStorage.getItem('user');
      
      console.log('=== AuthContext Init Debug ===');
      console.log('Stored user token found:', !!storedUserToken);
      console.log('Stored user token length:', storedUserToken?.length);
      console.log('Stored user token preview:', storedUserToken?.substring(0, 50) + '...');
      console.log('Stored user data found:', !!storedUser);
      
      if (storedUserToken && storedUser) {
        try {
          setUserToken(storedUserToken);
          setUser(JSON.parse(storedUser));
          console.log('✅ Auth context initialized with stored data');
        } catch (error) {
          console.error('❌ Error parsing stored user data:', error);
          localStorage.removeItem('userToken');
          localStorage.removeItem('user');
        }
      } else {
        console.log('⚠️ No stored auth data found');
      }
      setIsUserLoading(false);

      // Check service provider token
      const storedProviderToken = localStorage.getItem('serviceProviderToken');
      const storedProvider = localStorage.getItem('serviceProvider');
      
      if (storedProviderToken && storedProvider) {
        try {
          setServiceProviderToken(storedProviderToken);
          setServiceProvider(JSON.parse(storedProvider));
        } catch (error) {
          console.error('Error parsing stored service provider data:', error);
          localStorage.removeItem('serviceProviderToken');
          localStorage.removeItem('serviceProvider');
        }
      }
      setIsServiceProviderLoading(false);
    };

    initAuth();
  }, []);

  // User authentication functions
  const loginUser = async (email: string, password: string) => {
    try {
      console.log('=== AuthContext loginUser ===');
      console.log('Attempting login for:', email);
      
      const response = await apiClient.loginUser({ email, password });
      console.log('✅ Login API response received');
      console.log('Token received:', response.token?.substring(0, 50) + '...');
      console.log('User data received:', response.user);
      
      const user: User = {
        id: response.user.id.toString(),
        firstName: response.user.first_name,
        lastName: response.user.last_name,
        email: response.user.email,
        phone: response.user.phone || undefined,
        country: response.user.country || undefined,
        avatar: response.user.avatar || undefined
      };
      
      setUser(user);
      setUserToken(response.token);
      localStorage.setItem('userToken', response.token);
      localStorage.setItem('user', JSON.stringify(user));
      
      console.log('✅ Token and user data stored in localStorage');
      console.log('Token length stored:', response.token?.length);
      
      // Verify storage
      const storedToken = localStorage.getItem('userToken');
      console.log('Token verification - stored matches:', storedToken === response.token);
      
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      throw new Error(error.message || 'Login failed');
    }
  };

  const signupUser = async (userData: any) => {
    try {
      const response = await apiClient.registerUser({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password,
        confirmPassword: userData.confirmPassword,
        phone: userData.phone,
        nationality: userData.country,
        preferences: {
          activity_preferences: userData.activityPreferences || []
        }
      });
      
      const user: User = {
        id: response.user.id.toString(),
        firstName: response.user.first_name,
        lastName: response.user.last_name,
        email: response.user.email,
        phone: response.user.phone || undefined,
        country: response.user.country || undefined,
        avatar: response.user.avatar || undefined
      };
      
      setUser(user);
      setUserToken(response.token);
      localStorage.setItem('userToken', response.token);
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  };

  const logoutUser = () => {
    setUser(null);
    setUserToken(null);
    localStorage.removeItem('userToken');
    localStorage.removeItem('user');
  };

  // Service provider authentication functions
  const loginServiceProvider = async (email: string, password: string) => {
    try {
      // TODO: Implement actual API call
      console.log('Login service provider:', { email, password });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock service provider data
      const mockProvider: ServiceProvider = {
        id: '1',
        businessName: 'Mountain Adventures Nepal',
        ownerName: 'Ram Bahadur',
        email: email,
        businessType: 'Adventure Tours'
      };
      
      const token = 'mock-provider-jwt-token';
      
      setServiceProvider(mockProvider);
      setServiceProviderToken(token);
      localStorage.setItem('serviceProviderToken', token);
      localStorage.setItem('serviceProvider', JSON.stringify(mockProvider));
    } catch (error) {
      throw new Error('Service provider login failed');
    }
  };

  const signupServiceProvider = async (providerData: any) => {
    try {
      // TODO: Implement actual API call
      console.log('Signup service provider:', providerData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock service provider data
      const mockProvider: ServiceProvider = {
        id: '1',
        businessName: providerData.businessName,
        ownerName: providerData.ownerName,
        email: providerData.email,
        businessType: providerData.businessType
      };
      
      const token = 'mock-provider-jwt-token';
      
      setServiceProvider(mockProvider);
      setServiceProviderToken(token);
      localStorage.setItem('serviceProviderToken', token);
      localStorage.setItem('serviceProvider', JSON.stringify(mockProvider));
    } catch (error) {
      throw new Error('Service provider signup failed');
    }
  };

  const logoutServiceProvider = () => {
    setServiceProvider(null);
    setServiceProviderToken(null);
    localStorage.removeItem('serviceProviderToken');
    localStorage.removeItem('serviceProvider');
  };

  const value: AuthContextType = {
    // User
    user,
    userToken,
    isUserLoading,
    loginUser,
    signupUser,
    logoutUser,
    
    // Service Provider
    serviceProvider,
    serviceProviderToken,
    isServiceProviderLoading,
    loginServiceProvider,
    signupServiceProvider,
    logoutServiceProvider,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
