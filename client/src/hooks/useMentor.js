import { useState, useCallback, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export const useMentor = () => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  const sendMessage = async (text, currentTopic = 'General', sessionId = null) => {
    if (!text.trim()) return;

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await api.post('/mentor/chat', {
        message: text,
        conversationHistory: messages,
        currentTopic,
        sessionId
      });

      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting right now. Try again in a moment." }]);
    } finally {
      setIsLoading(false);
      setSuggestions([]); // clear suggestions after user interacts
    }
  };

  const loadSuggestions = useCallback(async () => {
    if (user && suggestions.length === 0 && messages.length === 0) {
      try {
        const res = await api.get(`/mentor/suggestions/${user._id}`);
        setSuggestions(res.data);
      } catch (err) {
        console.error(err);
      }
    }
  }, [user, suggestions.length, messages.length]);

  const toggleOpen = () => setIsOpen(prev => !prev);
  
  const clearHistory = () => {
    setMessages([]);
    setSuggestions([]);
  };

  return {
    messages,
    isLoading,
    suggestions,
    isOpen,
    sendMessage,
    loadSuggestions,
    toggleOpen,
    clearHistory
  };
};
