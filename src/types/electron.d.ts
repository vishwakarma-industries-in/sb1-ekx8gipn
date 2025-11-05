export interface ElectronAPI {
  // System controls
  systemShutdown: () => Promise<{ success: boolean; cancelled?: boolean }>;
  systemRestart: () => Promise<{ success: boolean; cancelled?: boolean }>;
  openApp: (appName: string) => Promise<{ success: boolean; error?: string }>;
  getSystemInfo: () => Promise<any>;
  
  // File operations
  selectFile: () => Promise<{ filePath?: string; cancelled?: boolean }>;
  
  // Plugin system
  loadPlugin: (pluginPath: string) => Promise<{ success: boolean; plugin?: string }>;
  
  // Voice recognition
  startVoiceRecognition: () => Promise<void>;
  stopVoiceRecognition: () => Promise<void>;
  
  // Email
  sendEmail: (emailData: any) => Promise<{ success: boolean; error?: string }>;
  
  // Calendar/Reminders
  createReminder: (reminder: any) => Promise<{ success: boolean }>;
  getReminders: () => Promise<any[]>;
  
  // Document processing
  processDocument: (filePath: string) => Promise<{ content: string; summary?: string }>;
  
  // Terminal
  executeCommand: (command: string) => Promise<{ output: string; error?: string }>;
  
  // Event listeners
  onVoiceCommand: (callback: (event: any, command: string) => void) => void;
  onSystemNotification: (callback: (event: any, notification: any) => void) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}