import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('echoSafeUser');
    if (savedUser) {
      try {
        const userObj = JSON.parse(savedUser);
        setUser(userObj);
        // Set the user name in audio context if available
        const audioEvent = new CustomEvent('setAudioUserName', { detail: userObj.name });
        window.dispatchEvent(audioEvent);
      } catch (error) {
        localStorage.removeItem('echoSafeUser');
      }
    }
    setIsLoading(false);
  }, []);

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('echoSafeUsers') || '[]');
    const foundUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (foundUser) {
      const userObj = { id: foundUser.id, name: foundUser.name, email: foundUser.email };
      setUser(userObj);
      localStorage.setItem('echoSafeUser', JSON.stringify(userObj));
      
      // Set user name in audio context and announce sign in
      const audioEvent = new CustomEvent('setAudioUserName', { detail: userObj.name });
      window.dispatchEvent(audioEvent);
      
      
      
      toast({
        title: "Welcome back!",
        description: `Signed in as ${userObj.name}`,
      });
      
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const signUp = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Get existing users
    const users = JSON.parse(localStorage.getItem('echoSafeUsers') || '[]');
    
    // Check if user already exists
    if (users.find((u: any) => u.email === email)) {
      toast({
        variant: "destructive",
        title: "Account exists",
        description: "An account with this email already exists.",
      });
      setIsLoading(false);
      return false;
    }
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // In a real app, this would be hashed
    };
    
    users.push(newUser);
    localStorage.setItem('echoSafeUsers', JSON.stringify(users));
    
    // Announce successful signup
    setTimeout(() => {
      const speakEvent = new CustomEvent('audioSpeak', { 
        detail: { text: `Welcome ${name}, your account has been created successfully`, priority: 'high' } 
      });
      window.dispatchEvent(speakEvent);
    }, 500);
    
    toast({
      title: "Account created!",
      description: `Welcome ${name}! You can now sign in.`,
    });
    
    setIsLoading(false);
    return true;
  };

  const signOut = () => {
    if (user) {
      // Announce sign out
      const speakEvent = new CustomEvent('audioSpeak', { 
        detail: { text: `You have signed out successfully, ${user.name}`, priority: 'high' } 
      });
      window.dispatchEvent(speakEvent);
      
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
    }
    
    setUser(null);
    localStorage.removeItem('echoSafeUser');
    
    // Clear user name from audio context
    const audioEvent = new CustomEvent('setAudioUserName', { detail: '' });
    window.dispatchEvent(audioEvent);
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};