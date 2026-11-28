import { useEffect, useState } from 'react';
import { SplashScreen } from './components/SplashScreen';
import { BranchPicker } from './components/BranchPicker';
import { ShoppingScreen } from './components/ShoppingScreen';
import { BRANCHES, type Branch } from './lib/branches';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [branch, setBranch] = useState<Branch | null>(() => {
    const savedId = localStorage.getItem('osher-ad-branch');
    return BRANCHES.find((item) => item.id === savedId) ?? null;
  });

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js');
      });
    }
  }, []);

  const handleBranchSelect = (selectedBranch: Branch) => {
    localStorage.setItem('osher-ad-branch', selectedBranch.id);
    setBranch(selectedBranch);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      {!showSplash && !branch && <BranchPicker items={[]} activeBranch={null} onSelect={handleBranchSelect} variant="screen" />}
      {!showSplash && branch && <ShoppingScreen branch={branch} onBranchChange={handleBranchSelect} />}
    </div>
  );
}

export default App;
