import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import '@mantine/spotlight/styles.css';
import '@xyflow/react/dist/style.css';
import './styles/global.css';
import './styles/lesson.css';
import './styles/typography.css';
import { App } from './App';
import { theme } from './theme';

function Root() {
  React.useEffect(() => {
    document.documentElement.setAttribute('data-mantine-color-scheme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  return (
    <MantineProvider theme={theme} forceColorScheme="light">
      <App />
    </MantineProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
