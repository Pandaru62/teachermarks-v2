import { useEffect, useState } from 'react';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface InstallEvent extends Event {
  prompt(): Promise<void>;
}

export default function InstallApp() {
  const [prompt, save] = useState<InstallEvent>();
  useEffect(() => {
    function ready(e: Event) {
      e.preventDefault();
      save(e as InstallEvent);
    }
    function installed() {
      save(undefined);
    }
    window.addEventListener('beforeinstallprompt', ready);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('beforeinstallprompt', ready);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);
  if (!prompt) return null;
  return (
    <button
      className="mx-auto my-4 flex items-center justify-center gap-2 text-test-100 font-bold"
      onClick={() => {
        save(undefined);
        void prompt.prompt();
      }}
    >
      <ArrowDownTrayIcon className="h-5 w-5" />
      Installer Teachermarks
    </button>
  );
}
