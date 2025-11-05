import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { MainInterface } from './components/MainInterface';
import { Sidebar } from './components/Sidebar';
import { Terminal } from './components/Terminal';
import { CodeEditor } from './components/CodeEditor';
import { pluginManager, builtInPlugins } from './services/PluginManager';

// Initialize built-in plugins
Object.values(builtInPlugins).forEach(plugin => {
  pluginManager.loadPlugin(plugin);
});

function App() {
  // Check if we're in sidebar mode
  const isSidebar = window.location.hash === '#/sidebar';

  if (isSidebar) {
    return <Sidebar />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainInterface />} />
        <Route path="/sidebar" element={<Sidebar />} />
        <Route path="/terminal" element={<Terminal />} />
        <Route path="/editor" element={<CodeEditor />} />
      </Routes>
    </Router>
  );
}

export default App;
