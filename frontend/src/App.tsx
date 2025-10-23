import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Chat from './components/Chat/Chat';
import ResourceExplorer from './components/ResourceExplorer/ResourceExplorer';
import DiagramViewer from './components/DiagramViewer/DiagramViewer';
import CostAnalysis from './components/CostAnalysis/CostAnalysis';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/chat" replace />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/resources" element={<ResourceExplorer />} />
          <Route path="/diagrams" element={<DiagramViewer />} />
          <Route path="/costs" element={<CostAnalysis />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
