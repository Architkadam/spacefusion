import { useState, useEffect, useRef } from "react";
import { Bot, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface Message {
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Hi! I'm your SpaceFusion AI assistant. I can help you find events, get information about bookings, and answer any questions you have. How can I help you today?",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || !isAuthenticated) return;

    const userMessage = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);

    // Add user message
    setMessages(prev => [...prev, {
      text: userMessage,
      isUser: true,
      timestamp: new Date()
    }]);

    try {
      const response = await apiRequest("POST", "/api/chat", { message: userMessage });
      const data = await response.json();

      // Add AI response
      setMessages(prev => [...prev, {
        text: data.response,
        isUser: false,
        timestamp: new Date()
      }]);
    } catch (error) {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }

      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        text: "I'm sorry, I'm experiencing some technical difficulties. Please try again later.",
        isUser: false,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="w-16 h-16 rounded-full gradient-space shadow-lg hover:shadow-xl hover:shadow-space-purple/50 transition-all duration-300"
          data-testid="button-chatbot-toggle"
        >
          <Bot className="text-white text-xl" />
        </Button>
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 h-96 bg-gradient-to-br from-space-dark to-space-darker rounded-xl border border-space-purple/30 shadow-xl z-40 flex flex-col"
             data-testid="chatbot-window">
          {/* Chat Header */}
          <div className="p-4 border-b border-space-purple/30">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-space-cyan">SpaceFusion AI</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-space-purple transition-colors"
                data-testid="button-close-chatbot"
              >
                <X />
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-1">Ask me anything about events!</p>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3" data-testid="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`rounded-lg p-3 ${
                  message.isUser
                    ? 'bg-space-cyan/20 ml-8 text-right'
                    : 'bg-space-purple/20'
                }`}
                data-testid={`message-${index}`}
              >
                <p className="text-sm">{message.text}</p>
              </div>
            ))}
            {isLoading && (
              <div className="bg-space-purple/20 rounded-lg p-3" data-testid="loading-message">
                <p className="text-sm">Typing...</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-space-purple/30">
            {isAuthenticated ? (
              <div className="flex space-x-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                  disabled={isLoading}
                  data-testid="input-chat-message"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="bg-space-purple hover:bg-space-purple/80"
                  data-testid="button-send-message"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-sm text-gray-400 mb-2">Please log in to chat</p>
                <Button
                  onClick={() => window.location.href = "/api/login"}
                  className="gradient-space"
                  data-testid="button-login-chat"
                >
                  Log In
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
