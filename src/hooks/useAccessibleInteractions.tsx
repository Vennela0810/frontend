import { useCallback } from 'react';
import { useAudio } from '@/contexts/AudioContext';

export const useAccessibleInteractions = () => {
  const { speak } = useAudio();

  // Handle navigation clicks
  const handleNavigation = useCallback((element: HTMLElement, customText?: string) => {
    const text = customText || 
                 element.getAttribute('aria-label') || 
                 element.getAttribute('title') || 
                 element.textContent?.trim() ||
                 'Navigation item';
    
    speak(`Navigating to ${text}`);
  }, [speak]);

  // Handle button clicks
  const handleButtonClick = useCallback((element: HTMLElement, customText?: string) => {
    const text = customText ||
                 element.getAttribute('aria-label') ||
                 element.textContent?.trim() ||
                 'Button';
    
    speak(`${text} activated`);
  }, [speak]);

  // Handle form interactions
  const handleFormFocus = useCallback((element: HTMLInputElement | HTMLTextAreaElement) => {
    const label = element.getAttribute('placeholder') ||
                  element.getAttribute('aria-label') ||
                  element.labels?.[0]?.textContent ||
                  'Input field';
    
    speak(`${label} focused`);
  }, [speak]);

  const handleHover = useCallback((element: HTMLElement, customText?: string) => {
    const text = customText || 
                 element.getAttribute('aria-label') || 
                 element.getAttribute('title') || 
                 element.textContent?.trim() ||
                 'Item';
    speak(`${text} focused`);
  }, [speak]);
  // Handle form submission
  const handleFormSubmit = useCallback((action?: string) => {
    const actionText = action || 'form';
    speak(`${actionText} processing, please wait`, 'high');
  }, [speak]);

  // Handle success messages
  const handleSuccess = useCallback((message?: string) => {
    const successText = message || 'Operation completed successfully';
    speak(successText, 'high');
  }, [speak]);

  // Handle error messages
  const handleError = useCallback((message?: string) => {
    const errorText = message || 'An error occurred';
    speak(`Error: ${errorText}`, 'high');
  }, [speak]);

  // Handle media interactions
  const handleMediaClick = useCallback((action: string) => {
    speak(`${action} media`);
  }, [speak]);

  return {
    handleNavigation,
    handleButtonClick,
    handleFormFocus,
    handleHover,
    handleFormSubmit,
    handleSuccess,
    handleError,
    handleMediaClick,
    speak
  };
};