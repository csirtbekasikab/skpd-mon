import { useEffect, useState } from 'react';

interface Settings {
  app_name?: string;
  app_logo?: string;
  app_favicon?: string;
  app_description?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_address?: string;
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://service.dev-app-tes.cloud/api/public/settings')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSettings(data.data);
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  return { 
    settings: settings || {
      app_name: 'e-Monev KIP',
      app_logo: '',
      app_favicon: '',
      app_description: 'Sistem Monitoring dan Evaluasi Keterbukaan Informasi Publik',
    }, 
    loading 
  };
}

// Made with Bob
