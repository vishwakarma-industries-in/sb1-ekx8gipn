import React, { useEffect, useRef, useState } from 'react';
import * as monaco from 'monaco-editor';
import { 
  FileText, 
  Save, 
  FolderOpen, 
  Play, 
  Settings,
  Code,
  FileCode,
  FileJson
} from 'lucide-react';

export const CodeEditor: React.FC = () => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [editor, setEditor] = useState<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [currentFile, setCurrentFile] = useState<string>('untitled.js');
  const [language, setLanguage] = useState<string>('javascript');
  const [theme, setTheme] = useState<string>('vs-dark');

  useEffect(() => {
    if (editorRef.current && !editor) {
      // Configure Monaco Editor
      monaco.editor.defineTheme('neurox-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'comment', foreground: '6A9955' },
          { token: 'keyword', foreground: '569CD6' },
          { token: 'string', foreground: 'CE9178' },
          { token: 'number', foreground: 'B5CEA8' },
        ],
        colors: {
          'editor.background': '#1a1a1a',
          'editor.foreground': '#ffffff',
          'editorCursor.foreground': '#ffffff',
          'editor.lineHighlightBackground': '#2a2a2a',
          'editorLineNumber.foreground': '#858585',
          'editor.selectionBackground': '#264f78',
          'editor.inactiveSelectionBackground': '#3a3d41',
        }
      });

      const editorInstance = monaco.editor.create(editorRef.current, {
        value: getDefaultCode(language),
        language: language,
        theme: 'neurox-dark',
        fontSize: 14,
        fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        insertSpaces: true,
        wordWrap: 'on',
        lineNumbers: 'on',
        renderWhitespace: 'selection',
        contextmenu: true,
        mouseWheelZoom: true,
      });

      // Add keyboard shortcuts
      editorInstance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
        saveFile();
      });

      editorInstance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyO, () => {
        openFile();
      });

      editorInstance.addCommand(monaco.KeyCode.F5, () => {
        runCode();
      });

      setEditor(editorInstance);

      return () => {
        editorInstance.dispose();
      };
    }
  }, [editor, language]);

  const getDefaultCode = (lang: string): string => {
    switch (lang) {
      case 'javascript':
        return `// Welcome to NeuroX Code Editor
console.log('Hello, NeuroX!');

function greet(name) {
  return \`Hello, \${name}! Welcome to NeuroX.\`;
}

const message = greet('Developer');
console.log(message);
`;
      case 'python':
        return `# Welcome to NeuroX Code Editor
print('Hello, NeuroX!')

def greet(name):
    return f'Hello, {name}! Welcome to NeuroX.'

message = greet('Developer')
print(message)
`;
      case 'typescript':
        return `// Welcome to NeuroX Code Editor
interface User {
  name: string;
  age: number;
}

function greet(user: User): string {
  return \`Hello, \${user.name}! Welcome to NeuroX.\`;
}

const user: User = { name: 'Developer', age: 25 };
console.log(greet(user));
`;
      case 'html':
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NeuroX</title>
</head>
<body>
    <h1>Welcome to NeuroX Code Editor</h1>
    <p>Start coding with AI assistance!</p>
</body>
</html>
`;
      case 'css':
        return `/* Welcome to NeuroX Code Editor */
body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: 0;
  padding: 20px;
  color: white;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}
`;
      default:
        return '// Welcome to NeuroX Code Editor\n// Start coding with AI assistance!';
    }
  };

  const changeLanguage = (newLanguage: string) => {
    if (editor) {
      const model = editor.getModel();
      if (model) {
        monaco.editor.setModelLanguage(model, newLanguage);
        editor.setValue(getDefaultCode(newLanguage));
      }
      setLanguage(newLanguage);
      setCurrentFile(`untitled.${getFileExtension(newLanguage)}`);
    }
  };

  const getFileExtension = (lang: string): string => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      html: 'html',
      css: 'css',
      json: 'json',
      markdown: 'md',
      xml: 'xml',
      yaml: 'yml',
    };
    return extensions[lang] || 'txt';
  };

  const saveFile = async () => {
    if (editor && window.electronAPI) {
      const content = editor.getValue();
      // In a real implementation, you would save to file system
      console.log('Saving file:', currentFile, content);
      // You could integrate with the file system here
    }
  };

  const openFile = async () => {
    if (window.electronAPI) {
      try {
        const result = await window.electronAPI.selectFile();
        if (!result.cancelled && result.filePath) {
          // In a real implementation, you would read the file content
          setCurrentFile(result.filePath.split('/').pop() || 'untitled.js');
        }
      } catch (error) {
        console.error('Error opening file:', error);
      }
    }
  };

  const runCode = () => {
    if (editor) {
      const code = editor.getValue();
      console.log('Running code:', code);
      
      // For JavaScript, you could evaluate it
      if (language === 'javascript') {
        try {
          // Note: eval is dangerous in production, this is just for demo
          const result = eval(code);
          console.log('Result:', result);
        } catch (error) {
          console.error('Runtime error:', error);
        }
      }
    }
  };

  const getLanguageIcon = (lang: string) => {
    switch (lang) {
      case 'javascript':
      case 'typescript':
        return <FileCode className="w-4 h-4" />;
      case 'json':
        return <FileJson className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="h-full bg-gray-900 flex flex-col">
      {/* Toolbar */}
      <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {getLanguageIcon(language)}
            <span className="text-white text-sm">{currentFile}</span>
          </div>
          <select
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
            className="bg-gray-700 text-white px-3 py-1 rounded text-sm border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="json">JSON</option>
            <option value="markdown">Markdown</option>
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={openFile}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
            title="Open File (Ctrl+O)"
          >
            <FolderOpen className="w-4 h-4 text-gray-300" />
          </button>
          <button
            onClick={saveFile}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
            title="Save File (Ctrl+S)"
          >
            <Save className="w-4 h-4 text-gray-300" />
          </button>
          <button
            onClick={runCode}
            className="p-2 bg-green-600 hover:bg-green-700 rounded transition-colors"
            title="Run Code (F5)"
          >
            <Play className="w-4 h-4 text-white" />
          </button>
          <button className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors">
            <Settings className="w-4 h-4 text-gray-300" />
          </button>
        </div>
      </div>

      {/* Editor */}
      <div ref={editorRef} className="flex-1" />

      {/* Status Bar */}
      <div className="bg-gray-800 px-4 py-1 flex items-center justify-between text-xs text-gray-400 border-t border-gray-700">
        <div className="flex items-center space-x-4">
          <span>Line 1, Column 1</span>
          <span>{language.toUpperCase()}</span>
          <span>UTF-8</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Spaces: 2</span>
          <span>NeuroX Code Editor</span>
        </div>
      </div>
    </div>
  );
};