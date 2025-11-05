import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Settings, 
  Terminal, 
  Code, 
  Mail, 
  Calendar, 
  FileText, 
  Cpu, 
  Volume2,
  Battery,
  Power,
  RotateCcw,
  Puzzle
} from 'lucide-react';
import { voiceService } from '../services/VoiceService';
import { aiService } from '../services/AIService';
import { pluginManager } from '../services/PluginManager';

interface SidebarProps {
  onCommand?: (command: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCommand }) => {
  const [isListening, setIsListening] = useState(false);
  const [systemInfo, setSystemInfo] = useState<any>(null);
  const [plugins, setPlugins] = useState<any[]>([]);

  useEffect(() => {
    // Load system info
    loadSystemInfo();
    
    // Load plugins
    loadPlugins();

    // Voice command listener
    const handleVoiceCommand = (event: any) => {
      const { command } = event.detail;
      handleCommand(command);
    };

    window.addEventListener('voiceCommand', handleVoiceCommand);
    return () => window.removeEventListener('voiceCommand', handleVoiceCommand);
  }, []);

  const loadSystemInfo = async () => {
    if (window.electronAPI) {
      try {
        const info = await window.electronAPI.getSystemInfo();
        setSystemInfo(info);
      } catch (error) {
        console.error('Failed to load system info:', error);
      }
    }
  };

  const loadPlugins = () => {
    const loadedPlugins = pluginManager.getLoadedPlugins();
    setPlugins(loadedPlugins);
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

  const handleCommand = async (command: string) => {
    try {
      const analysis = await aiService.analyzeCommand(command);
      
      if (analysis.confidence > 0.7) {
        // Execute command through plugin system
        await pluginManager.executePluginCommand(analysis.action, analysis.parameters);
      }
      
      if (onCommand) {
        onCommand(command);
      }
    } catch (error) {
      console.error('Command execution failed:', error);
    }
  };

  const executeSystemCommand = async (action: string) => {
    if (!window.electronAPI) return;

    try {
      switch (action) {
        case 'shutdown':
          await window.electronAPI.systemShutdown();
          break;
        case 'restart':
          await window.electronAPI.systemRestart();
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('System command failed:', error);
    }
  };

  return (
    <div className="h-full bg-gray-900/95 backdrop-blur-lg text-white p-4 flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-blue-400">NeuroX</h2>
        <p className="text-sm text-gray-400">AI Assistant</p>
      </div>

      {/* Voice Control */}
      <div className="mb-6">
        <button
          onClick={toggleVoiceRecognition}
          className={`w-full p-3 rounded-lg flex items-center justify-center space-x-2 transition-all ${
            isListening 
              ? 'bg-red-600 hover:bg-red-700 animate-pulse' 
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          <span>{isListening ? 'Stop Listening' : 'Start Listening'}</span>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={() => handleCommand('open terminal')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex flex-col items-center space-y-1 transition-colors"
          >
            <Terminal size={16} />
            <span className="text-xs">Terminal</span>
          </button>
          <button 
            onClick={() => handleCommand('open code editor')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex flex-col items-center space-y-1 transition-colors"
          >
            <Code size={16} />
            <span className="text-xs">Editor</span>
          </button>
          <button 
            onClick={() => handleCommand('compose email')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex flex-col items-center space-y-1 transition-colors"
          >
            <Mail size={16} />
            <span className="text-xs">Email</span>
          </button>
          <button 
            onClick={() => handleCommand('show calendar')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex flex-col items-center space-y-1 transition-colors"
          >
            <Calendar size={16} />
            <span className="text-xs">Calendar</span>
          </button>
        </div>
      </div>

      {/* System Info */}
      {systemInfo && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">System Status</h3>
          <div className="space-y-2">
            {systemInfo.battery && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <Battery size={14} />
                  <span>Battery</span>
                </div>
                <span className="text-green-400">{systemInfo.battery.percent}%</span>
              </div>
            )}
            {systemInfo.mem && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <Cpu size={14} />
                  <span>Memory</span>
                </div>
                <span className="text-blue-400">
                  {Math.round((systemInfo.mem.used / systemInfo.mem.total) * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* System Controls */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">System Control</h3>
        <div className="space-y-2">
          <button
            onClick={() => executeSystemCommand('restart')}
            className="w-full p-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg flex items-center space-x-2 text-sm transition-colors"
          >
            <RotateCcw size={14} />
            <span>Restart</span>
          </button>
          <button
            onClick={() => executeSystemCommand('shutdown')}
            className="w-full p-2 bg-red-600 hover:bg-red-700 rounded-lg flex items-center space-x-2 text-sm transition-colors"
          >
            <Power size={14} />
            <span>Shutdown</span>
          </button>
        </div>
      </div>

      {/* Plugins */}
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">Plugins</h3>
        <div className="space-y-2">
          {plugins.map((plugin) => (
            <div
              key={plugin.id}
              className="p-2 bg-gray-800 rounded-lg flex items-center space-x-2"
            >
              <Puzzle size={14} />
              <div className="flex-1">
                <div className="text-sm font-medium">{plugin.name}</div>
                <div className="text-xs text-gray-400">{plugin.version}</div>
              </div>
              <div className={`w-2 h-2 rounded-full ${plugin.enabled ? 'bg-green-400' : 'bg-gray-600'}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Settings */}
      <div className="mt-auto">
        <button className="w-full p-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center space-x-2 text-sm transition-colors">
          <Settings size={14} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};