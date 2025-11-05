import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export const Terminal: React.FC = () => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const [terminal, setTerminal] = useState<XTerm | null>(null);
  const [fitAddon, setFitAddon] = useState<FitAddon | null>(null);

  useEffect(() => {
    if (terminalRef.current && !terminal) {
      const term = new XTerm({
        theme: {
          background: '#1a1a1a',
          foreground: '#ffffff',
          cursor: '#ffffff',
          selection: '#ffffff30',
        },
        fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
        fontSize: 14,
        cursorBlink: true,
        allowTransparency: true,
      });

      const fit = new FitAddon();
      term.loadAddon(fit);

      term.open(terminalRef.current);
      fit.fit();

      // Welcome message
      term.writeln('NeuroX Terminal v1.0.0');
      term.writeln('Type "help" for available commands.');
      term.write('$ ');

      let currentLine = '';

      term.onData((data) => {
        switch (data) {
          case '\r': // Enter
            term.write('\r\n');
            if (currentLine.trim()) {
              executeCommand(currentLine.trim(), term);
            }
            currentLine = '';
            term.write('$ ');
            break;
          case '\u007F': // Backspace
            if (currentLine.length > 0) {
              currentLine = currentLine.slice(0, -1);
              term.write('\b \b');
            }
            break;
          default:
            if (data >= ' ') {
              currentLine += data;
              term.write(data);
            }
            break;
        }
      });

      setTerminal(term);
      setFitAddon(fit);

      // Handle resize
      const handleResize = () => {
        fit.fit();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        term.dispose();
      };
    }
  }, [terminal]);

  const executeCommand = async (command: string, term: XTerm) => {
    const args = command.split(' ');
    const cmd = args[0].toLowerCase();

    switch (cmd) {
      case 'help':
        term.writeln('Available commands:');
        term.writeln('  help     - Show this help message');
        term.writeln('  clear    - Clear the terminal');
        term.writeln('  echo     - Echo text');
        term.writeln('  date     - Show current date and time');
        term.writeln('  whoami   - Show current user');
        term.writeln('  pwd      - Show current directory');
        term.writeln('  ls       - List directory contents');
        term.writeln('  neurox   - NeuroX AI commands');
        break;

      case 'clear':
        term.clear();
        break;

      case 'echo':
        term.writeln(args.slice(1).join(' '));
        break;

      case 'date':
        term.writeln(new Date().toString());
        break;

      case 'whoami':
        term.writeln('neurox-user');
        break;

      case 'pwd':
        term.writeln('/home/neurox');
        break;

      case 'ls':
        term.writeln('Documents  Downloads  Pictures  Projects');
        break;

      case 'neurox':
        if (args[1]) {
          term.writeln(`Executing NeuroX command: ${args.slice(1).join(' ')}`);
          // Here you would integrate with the AI service
          try {
            if (window.electronAPI) {
              const result = await window.electronAPI.executeCommand(args.slice(1).join(' '));
              term.writeln(result.output || result.error || 'Command executed');
            } else {
              term.writeln('NeuroX commands require desktop mode');
            }
          } catch (error) {
            term.writeln(`Error: ${error}`);
          }
        } else {
          term.writeln('Usage: neurox <command>');
        }
        break;

      default:
        if (window.electronAPI) {
          try {
            const result = await window.electronAPI.executeCommand(command);
            if (result.output) {
              term.writeln(result.output);
            }
            if (result.error) {
              term.writeln(`Error: ${result.error}`);
            }
          } catch (error) {
            term.writeln(`Command not found: ${cmd}`);
          }
        } else {
          term.writeln(`Command not found: ${cmd}`);
        }
        break;
    }
  };

  return (
    <div className="h-full bg-gray-900 rounded-lg overflow-hidden">
      <div className="bg-gray-800 px-4 py-2 flex items-center space-x-2">
        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
        <span className="text-gray-400 text-sm ml-4">Terminal</span>
      </div>
      <div ref={terminalRef} className="h-full p-4" />
    </div>
  );
};