import { OpsHistoryPage } from './pages/OpsHistoryPage';

export function App() {
  const params = new URLSearchParams(window.location.search);
  const demo = params.get('demoState');

  if (demo === 'empty') {
    return <OpsHistoryPage initialItems={[]} />;
  }
  if (demo === 'supervisor') {
    return <OpsHistoryPage role="ops_supervisor" initialScope="site_all" />;
  }
  return <OpsHistoryPage role="ops_staff" />;
}

export default App;
