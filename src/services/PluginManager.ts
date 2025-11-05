export interface Plugin {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  icon?: string;
  enabled: boolean;
  initialize: () => Promise<void>;
  execute: (command: string, params?: any) => Promise<any>;
  cleanup?: () => Promise<void>;
  commands?: string[];
  shortcuts?: Record<string, string>;
}

export class PluginManager {
  private plugins: Map<string, Plugin> = new Map();
  private pluginCommands: Map<string, string> = new Map();

  async loadPlugin(pluginData: any): Promise<boolean> {
    try {
      const plugin: Plugin = {
        id: pluginData.id,
        name: pluginData.name,
        version: pluginData.version,
        description: pluginData.description,
        author: pluginData.author,
        icon: pluginData.icon,
        enabled: true,
        initialize: pluginData.initialize,
        execute: pluginData.execute,
        cleanup: pluginData.cleanup,
        commands: pluginData.commands || [],
        shortcuts: pluginData.shortcuts || {}
      };

      await plugin.initialize();
      this.plugins.set(plugin.id, plugin);

      // Register plugin commands
      plugin.commands?.forEach(command => {
        this.pluginCommands.set(command, plugin.id);
      });

      console.log(`Plugin loaded: ${plugin.name}`);
      return true;
    } catch (error) {
      console.error('Failed to load plugin:', error);
      return false;
    }
  }

  async unloadPlugin(pluginId: string): Promise<boolean> {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) return false;

    try {
      if (plugin.cleanup) {
        await plugin.cleanup();
      }

      // Unregister commands
      plugin.commands?.forEach(command => {
        this.pluginCommands.delete(command);
      });

      this.plugins.delete(pluginId);
      console.log(`Plugin unloaded: ${plugin.name}`);
      return true;
    } catch (error) {
      console.error('Failed to unload plugin:', error);
      return false;
    }
  }

  async executePluginCommand(command: string, params?: any): Promise<any> {
    const pluginId = this.pluginCommands.get(command);
    if (!pluginId) {
      throw new Error(`No plugin found for command: ${command}`);
    }

    const plugin = this.plugins.get(pluginId);
    if (!plugin || !plugin.enabled) {
      throw new Error(`Plugin not available: ${pluginId}`);
    }

    return await plugin.execute(command, params);
  }

  getLoadedPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  getEnabledPlugins(): Plugin[] {
    return Array.from(this.plugins.values()).filter(p => p.enabled);
  }

  enablePlugin(pluginId: string): boolean {
    const plugin = this.plugins.get(pluginId);
    if (plugin) {
      plugin.enabled = true;
      return true;
    }
    return false;
  }

  disablePlugin(pluginId: string): boolean {
    const plugin = this.plugins.get(pluginId);
    if (plugin) {
      plugin.enabled = false;
      return true;
    }
    return false;
  }

  getAvailableCommands(): string[] {
    return Array.from(this.pluginCommands.keys());
  }
}

export const pluginManager = new PluginManager();

// Built-in plugins
export const builtInPlugins = {
  terminal: {
    id: 'terminal',
    name: 'Terminal',
    version: '1.0.0',
    description: 'Built-in terminal emulator',
    author: 'NeuroX',
    commands: ['terminal', 'cmd', 'shell', 'exec'],
    initialize: async () => {
      console.log('Terminal plugin initialized');
    },
    execute: async (command: string, params?: any) => {
      if (window.electronAPI) {
        return await window.electronAPI.executeCommand(params?.command || '');
      }
      throw new Error('Terminal not available in web mode');
    }
  },

  codeEditor: {
    id: 'code-editor',
    name: 'Code Editor',
    version: '1.0.0',
    description: 'Built-in code editor with syntax highlighting',
    author: 'NeuroX',
    commands: ['edit', 'code', 'editor'],
    initialize: async () => {
      console.log('Code Editor plugin initialized');
    },
    execute: async (command: string, params?: any) => {
      // Code editor logic will be implemented in the UI components
      return { action: 'open-editor', file: params?.file };
    }
  },

  systemControl: {
    id: 'system-control',
    name: 'System Control',
    version: '1.0.0',
    description: 'System control and monitoring',
    author: 'NeuroX',
    commands: ['shutdown', 'restart', 'volume', 'battery', 'open'],
    initialize: async () => {
      console.log('System Control plugin initialized');
    },
    execute: async (command: string, params?: any) => {
      if (!window.electronAPI) {
        throw new Error('System control not available in web mode');
      }

      switch (command) {
        case 'shutdown':
          return await window.electronAPI.systemShutdown();
        case 'restart':
          return await window.electronAPI.systemRestart();
        case 'open':
          return await window.electronAPI.openApp(params?.app || '');
        default:
          return await window.electronAPI.getSystemInfo();
      }
    }
  }
};