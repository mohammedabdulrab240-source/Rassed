import React, { useEffect, useRef } from 'react';
import { AppProvider, useApp } from './store/AppStore';
import { PhoneFrame } from './components/PhoneFrame';
import { HomeScreen } from './screens/Home';
import { EnergyScreen } from './screens/Energy';
import { AdvisorScreen } from './screens/Advisor';
import { WaterScreen } from './screens/Water';
import { ForecastScreen } from './screens/Forecast';
import { SensorsScreen } from './screens/Sensors';
import { SensorDetailScreen } from './screens/SensorDetail';
import { StoreScreen } from './screens/Store';
import { AlertsScreen } from './screens/Alerts';
import { OptimizeScreen } from './screens/Optimize';

const ScreenRouter: React.FC = () => {
  const { currentEntry, state } = useApp();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Scroll to top when screen changes (unless Forecast scrolling to compare card)
    if (
      currentEntry.screen === 'forecast' &&
      currentEntry.params?.scrollToCompare
    ) {
      return;
    }
    scrollRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [currentEntry.screen, state.stack.length]);

  const renderScreen = () => {
    switch (currentEntry.screen) {
      case 'home':
        return <HomeScreen />;
      case 'energy':
        return <EnergyScreen />;
      case 'advisor':
        return <AdvisorScreen />;
      case 'water':
        return <WaterScreen />;
      case 'forecast':
        return <ForecastScreen />;
      case 'sensors':
        return <SensorsScreen />;
      case 'sensorDetail':
        return <SensorDetailScreen />;
      case 'store':
        return <StoreScreen />;
      case 'alerts':
        return <AlertsScreen />;
      case 'optimize':
        return <OptimizeScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return <PhoneFrame scrollRef={scrollRef}>{renderScreen()}</PhoneFrame>;
};

export default function App() {
  return (
    <AppProvider>
      <ScreenRouter />
    </AppProvider>
  );
}
