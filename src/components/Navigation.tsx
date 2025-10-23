import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useAccessibleInteractions } from '@/hooks/useAccessibleInteractions';
import { Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import AudioToggle from './AudioToggle';

const Navigation = () => {
  const location = useLocation();
  const { signOut } = useAuth();
  const { handleNavigation, handleButtonClick } = useAccessibleInteractions();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    handleButtonClick(document.activeElement as HTMLElement, `Dark mode ${newDarkMode ? 'enabled' : 'disabled'}`);
  };

  const handleSignOut = () => {
    handleButtonClick(document.activeElement as HTMLElement, 'Signing out');
    signOut();
  };

  const navItems = [
    { name: 'Home', path: '/home' },
    { name: 'Features', path: '/features' },
    { name: 'Upload', path: '/upload' },
  ];

  return (
    <motion.nav 
      className="fixed top-0 left-0 right-0 z-50 glass-card border-0 border-b border-card-glass-border"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link 
            to="/home" 
            className="flex items-center space-x-3"
            onClick={(e) => handleNavigation(e.currentTarget, 'Home page')}
            aria-label="Navigate to home page"
          >
            <motion.div 
              className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center text-white font-bold text-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ES
            </motion.div>
            <div>
              <h1 className="text-xl font-bold text-foreground">ECHO SAFE</h1>
              <p className="text-xs text-muted-foreground">AI companion for visually impaired</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={(e) => handleNavigation(e.currentTarget, item.name)}
                aria-label={`Navigate to ${item.name} page`}
                className={`text-sm font-medium transition-colors relative ${
                  location.pathname === item.path
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.name}
                {location.pathname === item.path && (
                  <motion.div
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full"
                    layoutId="activeTab"
                    initial={false}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            <AudioToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleDarkMode}
              className="w-10 h-10 p-0"
              aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="text-sm"
              aria-label="Sign out of your account"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navigation;