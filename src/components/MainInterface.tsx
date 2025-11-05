import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Paperclip, 
  Mic, 
  MicOff, 
  Settings, 
  Minimize2, 
  Maximize2, 
  X,
  Bot,
  User,
  ChevronUp
} from 'lucide-react';
import { aiService } from '../services/AIService';
import { voiceService } from '../services/VoiceService';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface CommandSuggestion {
  command: string;
  description: string;
  category: string;
}
export const MainInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<CommandSuggestion[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<CommandSuggestion[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const commandSuggestions: CommandSuggestion[] = [
    // System Control
    { command: "Open Google", description: "Open Google in your browser", category: "System" },
    { command: "Open calculator", description: "Launch the calculator app", category: "System" },
    { command: "Open notepad", description: "Open text editor", category: "System" },
    { command: "Open terminal", description: "Launch command prompt", category: "System" },
    { command: "Show system info", description: "Display system status and specs", category: "System" },
    { command: "Check battery", description: "Show battery level and status", category: "System" },
    { command: "Shutdown computer", description: "Safely shutdown the system", category: "System" },
    { command: "Restart computer", description: "Restart the system", category: "System" },
    
    // File Operations
    { command: "Analyze document", description: "Summarize and analyze a document", category: "Files" },
    { command: "Open file", description: "Select and process a file", category: "Files" },
    { command: "Summarize PDF", description: "Extract and summarize PDF content", category: "Files" },
    
    // Email
    { command: "Compose email", description: "Create a new email with AI assistance", category: "Email" },
    { command: "Write professional email", description: "Compose a formal business email", category: "Email" },
    { command: "Draft thank you email", description: "Create a thank you message", category: "Email" },
    
    // Code & Development
    { command: "Open code editor", description: "Launch the built-in code editor", category: "Development" },
    { command: "Generate Python code", description: "Create Python code snippets", category: "Development" },
    { command: "Generate JavaScript code", description: "Create JavaScript code", category: "Development" },
    { command: "Explain this code", description: "Get code explanations and documentation", category: "Development" },
    
    // AI Assistance
    { command: "Help me with", description: "Get assistance with any task", category: "AI" },
    { command: "What can you do?", description: "Learn about NeuroX capabilities", category: "AI" },
    { command: "Show available commands", description: "Display all available commands", category: "AI" }
  ];
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Add welcome message
    addMessage('assistant', 'Hello! I\'m NeuroX, your AI assistant. I can help you with system control, file analysis, coding, emails, and much more. Try saying "What can you do?" or click the suggestions below to get started!');
    setSuggestions(commandSuggestions);

    // Voice command listener
    const handleVoiceCommand = (event: any) => {
      const { command } = event.detail;
      handleUserInput(command);
    };

    window.addEventListener('voiceCommand', handleVoiceCommand);
    return () => window.removeEventListener('voiceCommand', handleVoiceCommand);
  }, []);

  useEffect(() => {
    // Filter suggestions based on input
    if (inputValue.trim()) {
      const filtered = commandSuggestions.filter(suggestion =>
        suggestion.command.toLowerCase().includes(inputValue.toLowerCase()) ||
        suggestion.description.toLowerCase().includes(inputValue.toLowerCase())
      );
      setFilteredSuggestions(filtered.slice(0, 5));
      setShowSuggestions(filtered.length > 0);
    } else {
      setFilteredSuggestions([]);
      setShowSuggestions(false);
    }
  }, [inputValue]);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (type: 'user' | 'assistant', content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleUserInput = async (input: string) => {
    if (!input.trim()) return;

    setShowSuggestions(false);
    addMessage('user', input);
    setIsLoading(true);

    try {
      // Analyze command first
      const analysis = await aiService.analyzeCommand(input);
      
      let response: string;
      
      // Handle specific commands with better intent matching
      if (analysis.intent === 'system_control' || input.toLowerCase().includes('open') || input.toLowerCase().includes('shutdown') || input.toLowerCase().includes('restart')) {
        response = await handleSystemCommand(analysis);
      } else if (analysis.intent === 'email' || input.toLowerCase().includes('email') || input.toLowerCase().includes('compose')) {
        response = await handleEmailCommand(analysis);
      } else if (analysis.intent === 'file_operation' || input.toLowerCase().includes('file') || input.toLowerCase().includes('document')) {
        response = await handleFileCommand(analysis);
      } else if (input.toLowerCase().includes('what can you do') || input.toLowerCase().includes('help') || input.toLowerCase().includes('commands')) {
        response = getCapabilitiesResponse();
      } else {
        // General AI response
        response = await aiService.generateResponse(input, undefined, false);
      }

      addMessage('assistant', response);
      
      // Speak response if voice was used
      if (isListening) {
        await voiceService.speak(response);
      }
    } catch (error) {
      console.error('Error processing input:', error);
      addMessage('assistant', 'I apologize, but I encountered an error processing your request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getCapabilitiesResponse = (): string => {
    return `I'm NeuroX, your advanced AI assistant! Here's what I can do:

🖥️ **System Control**
• Open applications (Google, Calculator, Notepad, etc.)
• Check system info, battery, and performance
• Safely shutdown or restart your computer

📁 **File Operations**
• Analyze and summarize documents
• Process PDF files and extract content
• Help organize and manage files

✉️ **Email Assistant**
• Compose professional emails
• Draft thank you notes and responses
• Help with email formatting and tone

💻 **Development Tools**
• Built-in code editor with syntax highlighting
• Generate code in multiple languages
• Explain and debug code snippets

🎤 **Voice & Text**
• Voice commands with wake word detection
• Natural language processing
• Text-to-speech responses

Try commands like "Open Google", "Compose email", "Show system info", or "Generate Python code"!`;
  };
  const handleSystemCommand = async (analysis: any): Promise<string> => {
    const { action, parameters } = analysis;
    
    if (!window.electronAPI) {
      // For web version, simulate the action
      switch (action) {
        case 'open_app':
          return `Opening ${parameters.app || 'application'}... (Desktop version required for actual execution)`;
        case 'shutdown':
          return 'Shutdown command received... (Desktop version required for actual execution)';
        case 'restart':
          return 'Restart command received... (Desktop version required for actual execution)';
        default:
          return 'System command recognized but desktop version required for execution.';
      }
    }

    try {
      switch (action) {
        case 'shutdown':
          addMessage('assistant', 'Initiating system shutdown...');
          const shutdownResult = await window.electronAPI.systemShutdown();
          return shutdownResult.cancelled ? 'Shutdown cancelled.' : 'Initiating system shutdown...';
        
        case 'restart':
          addMessage('assistant', 'Initiating system restart...');
          const restartResult = await window.electronAPI.systemRestart();
          return restartResult.cancelled ? 'Restart cancelled.' : 'Initiating system restart...';
        
        case 'open_app':
          const appName = parameters.app || analysis.parameters.application || 'application';
          addMessage('assistant', `Opening ${appName}...`);
          const appResult = await window.electronAPI.openApp(appName);
          return appResult.success ? `Successfully opened ${appName}.` : `Failed to open ${appName}: ${appResult.error}`;
        
        case 'system_info':
        case 'get_system_info':
          const info = await window.electronAPI.getSystemInfo();
          let statusText = 'System Status:\n';
          if (info.cpu) statusText += `- CPU: ${info.cpu.manufacturer} ${info.cpu.brand}\n`;
          if (info.mem) statusText += `- Memory: ${Math.round((info.mem.used / info.mem.total) * 100)}% used\n`;
          if (info.battery) statusText += `- Battery: ${info.battery.percent}%\n`;
          return statusText;
        
        default:
          return `System command "${action}" recognized but not yet implemented.`;
      }
    } catch (error) {
      console.error('System command error:', error);
      return `Error executing system command: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  };

  const handleEmailCommand = async (analysis: any): Promise<string> => {
    try {
      const request = analysis.parameters.request || analysis.parameters.content || 'compose an email';
      addMessage('assistant', 'Composing email...');
      const emailData = await aiService.composeEmail(request);
      return `I've composed an email for you:\n\nSubject: ${emailData.subject}\n\nBody:\n${emailData.body}\n\nWould you like me to send this email?`;
    } catch (error) {
      console.error('Email command error:', error);
      return 'I encountered an error composing the email. Please try again.';
    }
  };

  const handleFileCommand = async (analysis: any): Promise<string> => {
    if (!window.electronAPI) {
      return 'File operations require the desktop version of NeuroX. In the web version, I can help you understand file formats and provide guidance.';
    }

    try {
      addMessage('assistant', 'Processing file...');
      const fileResult = await window.electronAPI.selectFile();
      if (fileResult.cancelled) {
        return 'File selection cancelled.';
      }

      const processResult = await window.electronAPI.processDocument(fileResult.filePath!);
      const summary = await aiService.summarizeDocument(processResult.content);
      
      return `File processed successfully!\n\nSummary:\n${summary}`;
    } catch (error) {
      console.error('File command error:', error);
      return `Error processing file: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleUserInput(inputValue);
    setInputValue('');
  };

  const handleSuggestionClick = (suggestion: CommandSuggestion) => {
    setInputValue(suggestion.command);
    setShowSuggestions(false);
    handleUserInput(suggestion.command);
  };
  const toggleVoiceRecognition = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      voiceService.startListening();
      setIsListening(true);
    }
  };

  const handleFileUpload = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.selectFile();
      if (!result.cancelled) {
        handleUserInput(`Please analyze this file: ${result.filePath}`);
      }
    }
  };

  const showQuickSuggestions = () => {
    const quickSuggestions = [
      { command: "What can you do?", description: "Learn about my capabilities", category: "AI" },
      { command: "Open Google", description: "Open Google in browser", category: "System" },
      { command: "Show system info", description: "Display system status", category: "System" },
      { command: "Compose email", description: "Create a new email", category: "Email" }
    ];
    
    const suggestionText = "Here are some things you can try:\n\n" + 
      quickSuggestions.map(s => `• ${s.command} - ${s.description}`).join('\n');
    
    addMessage('assistant', suggestionText);
  };
  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex flex-col">
      {/* Title Bar */}
      <div className="bg-gray-800/50 backdrop-blur-lg p-4 flex items-center justify-between border-b border-gray-700/50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-semibold">NeuroX</h1>
            <p className="text-gray-400 text-sm">AI Assistant</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={showQuickSuggestions}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Show suggestions"
          >
            <ChevronUp size={16} className="text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <Settings size={16} className="text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <Minimize2 size={16} className="text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <Maximize2 size={16} className="text-gray-400" />
          </button>
          <button className="p-2 hover:bg-red-600 rounded-lg transition-colors">
            <X size={16} className="text-gray-400" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start space-x-3 ${
              message.type === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.type === 'assistant' && (
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot size={16} className="text-white" />
              </div>
            )}
            <div
              className={`max-w-2xl p-4 rounded-2xl ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white ml-12'
                  : 'bg-white/10 backdrop-blur-lg text-white mr-12'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              <p className="text-xs opacity-70 mt-2">
                {message.timestamp.toLocaleTimeString()}
              </p>
            </div>
            {message.type === 'user' && (
              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                <User size={16} className="text-white" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <Bot size={16} className="text-white" />
            </div>
            <div className="bg-white/10 backdrop-blur-lg text-white p-4 rounded-2xl">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-gray-800/50 backdrop-blur-lg border-t border-gray-700/50">
        {/* Suggestions */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="mb-4 bg-white/10 backdrop-blur-lg rounded-lg border border-gray-600/50 max-h-48 overflow-y-auto">
            {filteredSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full p-3 text-left hover:bg-white/10 transition-colors border-b border-gray-600/30 last:border-b-0"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white font-medium">{suggestion.command}</div>
                    <div className="text-gray-400 text-sm">{suggestion.description}</div>
                  </div>
                  <div className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
                    {suggestion.category}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Quick Actions Bar */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-gray-400 text-sm">Quick Actions:</span>
            <button
              onClick={() => handleUserInput("What can you do?")}
              className="px-3 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs rounded-full transition-colors"
            >
              Help
            </button>
            <button
              onClick={() => handleUserInput("Show system info")}
              className="px-3 py-1 bg-green-600/20 hover:bg-green-600/30 text-green-300 text-xs rounded-full transition-colors"
            >
              System
            </button>
            <button
              onClick={() => handleUserInput("Open Google")}
              className="px-3 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs rounded-full transition-colors"
            >
              Open App
            </button>
          </div>
          <div className="text-xs text-gray-500">
            {isListening ? (
              <span className="flex items-center space-x-1 text-red-400">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                <span>Listening...</span>
              </span>
            ) : (
              <span>Press Ctrl+Shift+N to toggle window</span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          {/* Input Container with Enhanced Design */}
          <div className="flex items-center space-x-3 bg-white/5 backdrop-blur-lg border border-gray-600/50 rounded-2xl p-2 focus-within:border-blue-500/50 focus-within:bg-white/10 transition-all duration-200">
            {/* File Upload Button */}
            <button
              type="button"
              onClick={handleFileUpload}
              className="p-2 bg-gray-700/50 hover:bg-gray-600/50 rounded-xl transition-all duration-200 group"
              title="Upload file for analysis"
            >
              <Paperclip size={18} className="text-gray-300 group-hover:text-white transition-colors" />
            </button>

            {/* Voice Button with Enhanced Visual Feedback */}
            <button
              type="button"
              onClick={toggleVoiceRecognition}
              className={`p-2 rounded-xl transition-all duration-200 ${
                isListening 
                  ? 'bg-red-600/80 hover:bg-red-600 shadow-lg shadow-red-600/25' 
                  : 'bg-gray-700/50 hover:bg-gray-600/50'
              }`}
              title={isListening ? "Stop listening" : "Start voice input"}
            >
              {isListening ? (
                <div className="relative">
                  <MicOff size={18} className="text-white" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping"></div>
                </div>
              ) : (
                <Mic size={18} className="text-gray-300 hover:text-white transition-colors" />
              )}
            </button>

            {/* Enhanced Input Field */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything... Try: 'Open Google', 'Show system info', 'Compose email'"
                className="w-full p-3 bg-transparent text-white placeholder-gray-400 focus:outline-none text-sm"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && filteredSuggestions.length > 0) {
                    e.preventDefault();
                    setInputValue(filteredSuggestions[0].command);
                  }
                }}
              />
              {/* Character Counter */}
              {inputValue.length > 50 && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">
                  {inputValue.length}/500
                </div>
              )}
            </div>

            {/* Enhanced Send Button */}
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className={`p-2 rounded-xl transition-all duration-200 ${
                isLoading || !inputValue.trim()
                  ? 'bg-gray-600/50 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40'
              }`}
              title="Send message"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Send size={18} className="text-white" />
              )}
            </button>
          </div>

          {/* Input Hints */}
          <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <span>💡 Tip: Use voice commands or type naturally</span>
              {inputValue.length === 0 && (
                <span>Press Tab for suggestions</span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <kbd className="px-2 py-1 bg-gray-700/50 rounded text-xs">Ctrl</kbd>
              <span>+</span>
              <kbd className="px-2 py-1 bg-gray-700/50 rounded text-xs">Enter</kbd>
              <span>to send</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};