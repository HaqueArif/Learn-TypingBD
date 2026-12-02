import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Header, type ActiveTab } from './components/Header';
import { TypingSessionProvider, useTypingSession } from './context/TypingSessionContext';

const CURRENT_YEAR = new Date().getFullYear();

function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { inputMode, setInputMode } = useTypingSession();

  const getTabFromPath = (pathname: string): ActiveTab => {
    if (pathname.startsWith('/speed-test')) return 'speed-test';
    if (pathname.startsWith('/custom')) return 'custom';
    if (pathname.startsWith('/stats')) return 'stats';
    if (pathname.startsWith('/guide')) return 'guide';
    return 'lessons';
  };

  const activeTab = getTabFromPath(location.pathname);

  const navigateToTab = (tab: ActiveTab) => {
    const pathMap: Record<ActiveTab, string> = {
      lessons: '/lessons',
      'speed-test': '/speed-test',
      custom: '/custom-practice',
      stats: '/stats',
      guide: '/guide',
    };
    navigate(pathMap[tab]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Header
        activeTab={activeTab}
        onSelectTab={navigateToTab}
        inputMode={inputMode}
        onChangeInputMode={setInputMode}
      />

      <main className="flex-1 pb-16">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-700">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            © {CURRENT_YEAR} বিজয় টাইপিং - Typing.com Style Bangla Typing Platform
          </div>
          <div className="flex items-center gap-4 text-slate-700 font-medium">
            <span>বিজয় বায়ান্ন লেআউট</span>
            <span>•</span>
            <span>২০০+ নিবিড় অনুশীলনী ধাপ</span>
            <span>•</span>
            <span>দুর্বল বর্ণ ট্র্যাকার</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <TypingSessionProvider>
      <AppLayout />
    </TypingSessionProvider>
  );
}

export default App;
