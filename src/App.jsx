import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import KpiStrip from './components/KpiStrip';
import EditorPanel from './components/EditorPanel';
import InspectorPanel from './components/InspectorPanel';
import BackgroundSlider from './components/BackgroundSlider';
import Footer from './components/Footer';
import AdminModal from './components/AdminModal';
import Toast from './components/Toast';

function Workspace() {
  const { focusMode } = useApp();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto w-full max-w-[1380px] flex-1 space-y-5 px-4 py-5 sm:px-6">
        <KpiStrip />

        {focusMode ? (
          <div className="mx-auto max-w-4xl">
            <EditorPanel />
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <EditorPanel />
            </div>
            <div className="lg:col-span-4">
              <InspectorPanel />
            </div>
          </div>
        )}

        {!focusMode && <BackgroundSlider />}
      </main>

      <Footer />
      <AdminModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Workspace />
    </AppProvider>
  );
}
