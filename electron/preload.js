const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // System controls
  systemShutdown: () => ipcRenderer.invoke('system-shutdown'),
  systemRestart: () => ipcRenderer.invoke('system-restart'),
  openApp: (appName) => ipcRenderer.invoke('open-app', appName),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  
  // File operations
  selectFile: () => ipcRenderer.invoke('select-file'),
  
  // Plugin system
  loadPlugin: (pluginPath) => ipcRenderer.invoke('load-plugin', pluginPath),
  
  // Voice recognition
  startVoiceRecognition: () => ipcRenderer.invoke('start-voice-recognition'),
  stopVoiceRecognition: () => ipcRenderer.invoke('stop-voice-recognition'),
  
  // Email
  sendEmail: (emailData) => ipcRenderer.invoke('send-email', emailData),
  
  // Calendar/Reminders
  createReminder: (reminder) => ipcRenderer.invoke('create-reminder', reminder),
  getReminders: () => ipcRenderer.invoke('get-reminders'),
  
  // Document processing
  processDocument: (filePath) => ipcRenderer.invoke('process-document', filePath),
  
  // Terminal
  executeCommand: (command) => ipcRenderer.invoke('execute-command', command),
  
  // Event listeners
  onVoiceCommand: (callback) => ipcRenderer.on('voice-command', callback),
  onSystemNotification: (callback) => ipcRenderer.on('system-notification', callback)
});

// Global error handler
window.addEventListener('error', (event) => {
  console.error('Renderer error:', event.error);
});