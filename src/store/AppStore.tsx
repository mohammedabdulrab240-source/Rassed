import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef } from 'react';
import { FloorId, Lang, RoomUsage } from '../data/mockData';

export type ScreenId =
  | 'home'
  | 'energy'
  | 'advisor'
  | 'water'
  | 'forecast'
  | 'sensors'
  | 'sensorDetail'
  | 'store'
  | 'alerts'
  | 'optimize';

export interface ScreenParams {
  floor?: FloorId;
  sensorId?: string;
  openRoom?: RoomUsage['id'];
  problem?: 1 | 2 | 3;
  compareA?: number;
  compareB?: number;
  scrollToCompare?: boolean;
}

export interface StackEntry {
  screen: ScreenId;
  params?: ScreenParams;
}

export interface AddedDevice {
  id: string;
  name: string;
  watts: number;
  hours: number;
  kwh: number;
}

export interface AddedFixture {
  id: string;
  name: string;
  litersPerDay: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'advisor';
  text?: string;
  ruleId?: string;
  source?: 'gemini' | 'local';
  isWelcome?: boolean;
}

export interface ToastState {
  id: number;
  message: string;
}

export interface AppState {
  lang: Lang;
  stack: StackEntry[];
  toast: ToastState | null;
  valveClosed: { g: boolean; f: boolean };
  acSet24: boolean;
  techBooked: boolean;
  advisorDone: Record<string, boolean>;
  advisorProblem: 1 | 2 | 3;
  advisorOption: 0 | 1 | 2;
  advisorStepsOpen: boolean;
  addedDevices: Record<string, AddedDevice[]>;
  addedFixtures: Record<string, AddedFixture[]>;
  sensorOrdered: boolean;
  installOption: 0 | 1;
  optimizeOff: Record<string, boolean>;
  chatMessages: ChatMessage[];
  forecast: {
    horizon: 1 | 7 | 30;
    compareA: number;
    compareB: number;
    selectedWeatherGroup: number;
    weatherActions: Record<string, boolean>;
    scrollToCompareTick: number;
  };
}

function readStoredLang(): Lang {
  try {
    const saved = window.localStorage.getItem('nabd-lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'ar';
}

const initialState: AppState = {
  lang: typeof window !== 'undefined' ? readStoredLang() : 'ar',
  stack: [{ screen: 'home' }],
  toast: null,
  valveClosed: { g: false, f: false },
  acSet24: false,
  techBooked: false,
  advisorDone: {},
  advisorProblem: 1,
  advisorOption: 0,
  advisorStepsOpen: false,
  addedDevices: {},
  addedFixtures: {},
  sensorOrdered: false,
  installOption: 1,
  optimizeOff: {},
  chatMessages: [
    {
      id: 'welcome',
      role: 'advisor',
      isWelcome: true,
    },
  ],
  forecast: {
    horizon: 7,
    compareA: 3, // May
    compareB: 5, // Jul
    selectedWeatherGroup: 0,
    weatherActions: {},
    scrollToCompareTick: 0,
  },
};

type Action =
  | { type: 'SET_LANG'; lang: Lang }
  | { type: 'NAVIGATE'; screen: ScreenId; params?: ScreenParams }
  | { type: 'SWITCH_TAB'; tab: 'home' | 'energy' | 'advisor' | 'water' | 'forecast' }
  | { type: 'GO_BACK' }
  | { type: 'SHOW_TOAST'; id: number; message: string }
  | { type: 'HIDE_TOAST' }
  | { type: 'TOGGLE_VALVE'; floor: 'g' | 'f' }
  | { type: 'SET_AC_24'; value: boolean }
  | { type: 'TOGGLE_AC_24' }
  | { type: 'TOGGLE_TECH_BOOKED' }
  | { type: 'TOGGLE_ADVISOR_DONE'; key: string }
  | { type: 'SET_ADVISOR_PROBLEM'; problem: 1 | 2 | 3 }
  | { type: 'SET_ADVISOR_OPTION'; option: 0 | 1 | 2 }
  | { type: 'SET_ADVISOR_STEPS_OPEN'; open: boolean }
  | { type: 'ADD_DEVICE'; roomId: string; device: AddedDevice }
  | { type: 'REMOVE_DEVICE'; roomId: string; deviceId: string }
  | { type: 'ADD_FIXTURE'; sensorId: string; fixture: AddedFixture }
  | { type: 'REMOVE_FIXTURE'; sensorId: string; fixtureId: string }
  | { type: 'SET_INSTALL_OPTION'; option: 0 | 1 }
  | { type: 'TOGGLE_SENSOR_ORDER' }
  | { type: 'TOGGLE_OPTIMIZE_ACTION'; actionId: string }
  | { type: 'SET_ALL_OPTIMIZE'; off: boolean; actionIds: string[] }
  | { type: 'ADD_CHAT_MESSAGE'; message: ChatMessage }
  | { type: 'SET_FORECAST_HORIZON'; horizon: 1 | 7 | 30 }
  | { type: 'SET_COMPARE_MONTHS'; compareA: number; compareB: number }
  | { type: 'SET_WEATHER_GROUP'; group: number }
  | { type: 'TOGGLE_WEATHER_ACTION'; key: string };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_LANG':
      return { ...state, lang: action.lang };
    case 'NAVIGATE': {
      const nextStack = [...state.stack, { screen: action.screen, params: action.params }];
      let nextState: AppState = { ...state, stack: nextStack };
      if (action.screen === 'advisor' && action.params?.problem) {
        nextState = {
          ...nextState,
          advisorProblem: action.params.problem,
          advisorOption: 0,
          advisorStepsOpen: false,
        };
      }
      if (action.screen === 'forecast' && (action.params?.compareA !== undefined || action.params?.compareB !== undefined || action.params?.scrollToCompare)) {
        nextState = {
          ...nextState,
          forecast: {
            ...nextState.forecast,
            compareA: action.params.compareA ?? nextState.forecast.compareA,
            compareB: action.params.compareB ?? nextState.forecast.compareB,
            scrollToCompareTick: action.params.scrollToCompare
              ? nextState.forecast.scrollToCompareTick + 1
              : nextState.forecast.scrollToCompareTick,
          },
        };
      }
      return nextState;
    }
    case 'SWITCH_TAB': {
      return {
        ...state,
        stack: [{ screen: action.tab }],
      };
    }
    case 'GO_BACK': {
      if (state.stack.length <= 1) {
        return { ...state, stack: [{ screen: 'home' }] };
      }
      return { ...state, stack: state.stack.slice(0, -1) };
    }
    case 'SHOW_TOAST':
      return { ...state, toast: { id: action.id, message: action.message } };
    case 'HIDE_TOAST':
      return { ...state, toast: null };
    case 'TOGGLE_VALVE':
      return {
        ...state,
        valveClosed: {
          ...state.valveClosed,
          [action.floor]: !state.valveClosed[action.floor],
        },
      };
    case 'SET_AC_24':
      return { ...state, acSet24: action.value };
    case 'TOGGLE_AC_24':
      return { ...state, acSet24: !state.acSet24 };
    case 'TOGGLE_TECH_BOOKED':
      return { ...state, techBooked: !state.techBooked };
    case 'TOGGLE_ADVISOR_DONE':
      return {
        ...state,
        advisorDone: {
          ...state.advisorDone,
          [action.key]: !state.advisorDone[action.key],
        },
      };
    case 'SET_ADVISOR_PROBLEM':
      return {
        ...state,
        advisorProblem: action.problem,
        advisorOption: 0,
        advisorStepsOpen: false,
      };
    case 'SET_ADVISOR_OPTION':
      return {
        ...state,
        advisorOption: action.option,
        advisorStepsOpen: false,
      };
    case 'SET_ADVISOR_STEPS_OPEN':
      return { ...state, advisorStepsOpen: action.open };
    case 'ADD_DEVICE': {
      const prev = state.addedDevices[action.roomId] ?? [];
      return {
        ...state,
        addedDevices: {
          ...state.addedDevices,
          [action.roomId]: [...prev, action.device],
        },
      };
    }
    case 'REMOVE_DEVICE': {
      const prev = state.addedDevices[action.roomId] ?? [];
      return {
        ...state,
        addedDevices: {
          ...state.addedDevices,
          [action.roomId]: prev.filter((d) => d.id !== action.deviceId),
        },
      };
    }
    case 'ADD_FIXTURE': {
      const prev = state.addedFixtures[action.sensorId] ?? [];
      return {
        ...state,
        addedFixtures: {
          ...state.addedFixtures,
          [action.sensorId]: [...prev, action.fixture],
        },
      };
    }
    case 'REMOVE_FIXTURE': {
      const prev = state.addedFixtures[action.sensorId] ?? [];
      return {
        ...state,
        addedFixtures: {
          ...state.addedFixtures,
          [action.sensorId]: prev.filter((f) => f.id !== action.fixtureId),
        },
      };
    }
    case 'SET_INSTALL_OPTION':
      return { ...state, installOption: action.option };
    case 'TOGGLE_SENSOR_ORDER':
      return { ...state, sensorOrdered: !state.sensorOrdered };
    case 'TOGGLE_OPTIMIZE_ACTION':
      return {
        ...state,
        optimizeOff: {
          ...state.optimizeOff,
          [action.actionId]: !state.optimizeOff[action.actionId],
        },
      };
    case 'SET_ALL_OPTIMIZE': {
      const nextOff: Record<string, boolean> = {};
      if (action.off) {
        for (const id of action.actionIds) nextOff[id] = true;
      }
      return { ...state, optimizeOff: nextOff };
    }
    case 'ADD_CHAT_MESSAGE':
      return { ...state, chatMessages: [...state.chatMessages, action.message] };
    case 'SET_FORECAST_HORIZON':
      return {
        ...state,
        forecast: {
          ...state.forecast,
          horizon: action.horizon,
          selectedWeatherGroup: 0,
        },
      };
    case 'SET_COMPARE_MONTHS':
      return {
        ...state,
        forecast: {
          ...state.forecast,
          compareA: action.compareA,
          compareB: action.compareB,
        },
      };
    case 'SET_WEATHER_GROUP':
      return {
        ...state,
        forecast: {
          ...state.forecast,
          selectedWeatherGroup: action.group,
        },
      };
    case 'TOGGLE_WEATHER_ACTION':
      return {
        ...state,
        forecast: {
          ...state.forecast,
          weatherActions: {
            ...state.forecast.weatherActions,
            [action.key]: !state.forecast.weatherActions[action.key],
          },
        },
      };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  currentEntry: StackEntry;
  setLang: (lang: Lang) => void;
  navigate: (screen: ScreenId, params?: ScreenParams) => void;
  switchTab: (tab: 'home' | 'energy' | 'advisor' | 'water' | 'forecast') => void;
  goBack: () => void;
  showToast: (message: string) => void;
  toggleValve: (floor: 'g' | 'f') => void;
  setAc24: (value: boolean) => void;
  toggleAc24: () => void;
  toggleTechBooked: () => void;
  toggleAdvisorDone: (key: string) => void;
  setAdvisorProblem: (problem: 1 | 2 | 3) => void;
  setAdvisorOption: (option: 0 | 1 | 2) => void;
  setAdvisorStepsOpen: (open: boolean) => void;
  addDevice: (roomId: string, device: AddedDevice) => void;
  removeDevice: (roomId: string, deviceId: string) => void;
  addFixture: (sensorId: string, fixture: AddedFixture) => void;
  removeFixture: (sensorId: string, fixtureId: string) => void;
  setInstallOption: (option: 0 | 1) => void;
  toggleSensorOrder: () => void;
  toggleOptimizeAction: (actionId: string) => void;
  setAllOptimize: (off: boolean, actionIds: string[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  setForecastHorizon: (horizon: 1 | 7 | 30) => void;
  setCompareMonths: (compareA: number, compareB: number) => void;
  setWeatherGroup: (group: number) => void;
  toggleWeatherAction: (key: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.lang;
    try {
      window.localStorage.setItem('nabd-lang', state.lang);
    } catch {
      // ignore
    }
  }, [state.lang]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    dispatch({ type: 'SHOW_TOAST', id, message });
    toastTimerRef.current = window.setTimeout(() => {
      dispatch({ type: 'HIDE_TOAST' });
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  const setLang = useCallback((lang: Lang) => dispatch({ type: 'SET_LANG', lang }), []);
  const navigate = useCallback((screen: ScreenId, params?: ScreenParams) => {
    dispatch({ type: 'NAVIGATE', screen, params });
  }, []);
  const switchTab = useCallback((tab: 'home' | 'energy' | 'advisor' | 'water' | 'forecast') => {
    dispatch({ type: 'SWITCH_TAB', tab });
  }, []);
  const goBack = useCallback(() => dispatch({ type: 'GO_BACK' }), []);
  const toggleValve = useCallback((floor: 'g' | 'f') => dispatch({ type: 'TOGGLE_VALVE', floor }), []);
  const setAc24 = useCallback((value: boolean) => dispatch({ type: 'SET_AC_24', value }), []);
  const toggleAc24 = useCallback(() => dispatch({ type: 'TOGGLE_AC_24' }), []);
  const toggleTechBooked = useCallback(() => dispatch({ type: 'TOGGLE_TECH_BOOKED' }), []);
  const toggleAdvisorDone = useCallback((key: string) => dispatch({ type: 'TOGGLE_ADVISOR_DONE', key }), []);
  const setAdvisorProblem = useCallback((problem: 1 | 2 | 3) => dispatch({ type: 'SET_ADVISOR_PROBLEM', problem }), []);
  const setAdvisorOption = useCallback((option: 0 | 1 | 2) => dispatch({ type: 'SET_ADVISOR_OPTION', option }), []);
  const setAdvisorStepsOpen = useCallback((open: boolean) => dispatch({ type: 'SET_ADVISOR_STEPS_OPEN', open }), []);
  const addDevice = useCallback((roomId: string, device: AddedDevice) => dispatch({ type: 'ADD_DEVICE', roomId, device }), []);
  const removeDevice = useCallback(
    (roomId: string, deviceId: string) => dispatch({ type: 'REMOVE_DEVICE', roomId, deviceId }),
    []
  );
  const addFixture = useCallback(
    (sensorId: string, fixture: AddedFixture) => dispatch({ type: 'ADD_FIXTURE', sensorId, fixture }),
    []
  );
  const removeFixture = useCallback(
    (sensorId: string, fixtureId: string) => dispatch({ type: 'REMOVE_FIXTURE', sensorId, fixtureId }),
    []
  );
  const setInstallOption = useCallback((option: 0 | 1) => dispatch({ type: 'SET_INSTALL_OPTION', option }), []);
  const toggleSensorOrder = useCallback(() => dispatch({ type: 'TOGGLE_SENSOR_ORDER' }), []);
  const toggleOptimizeAction = useCallback(
    (actionId: string) => dispatch({ type: 'TOGGLE_OPTIMIZE_ACTION', actionId }),
    []
  );
  const setAllOptimize = useCallback(
    (off: boolean, actionIds: string[]) => dispatch({ type: 'SET_ALL_OPTIMIZE', off, actionIds }),
    []
  );
  const addChatMessage = useCallback((message: ChatMessage) => dispatch({ type: 'ADD_CHAT_MESSAGE', message }), []);
  const setForecastHorizon = useCallback(
    (horizon: 1 | 7 | 30) => dispatch({ type: 'SET_FORECAST_HORIZON', horizon }),
    []
  );
  const setCompareMonths = useCallback(
    (compareA: number, compareB: number) => dispatch({ type: 'SET_COMPARE_MONTHS', compareA, compareB }),
    []
  );
  const setWeatherGroup = useCallback((group: number) => dispatch({ type: 'SET_WEATHER_GROUP', group }), []);
  const toggleWeatherAction = useCallback((key: string) => dispatch({ type: 'TOGGLE_WEATHER_ACTION', key }), []);

  const currentEntry = state.stack[state.stack.length - 1] ?? { screen: 'home' };

  return (
    <AppContext.Provider
      value={{
        state,
        currentEntry,
        setLang,
        navigate,
        switchTab,
        goBack,
        showToast,
        toggleValve,
        setAc24,
        toggleAc24,
        toggleTechBooked,
        toggleAdvisorDone,
        setAdvisorProblem,
        setAdvisorOption,
        setAdvisorStepsOpen,
        addDevice,
        removeDevice,
        addFixture,
        removeFixture,
        setInstallOption,
        toggleSensorOrder,
        toggleOptimizeAction,
        setAllOptimize,
        addChatMessage,
        setForecastHorizon,
        setCompareMonths,
        setWeatherGroup,
        toggleWeatherAction,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
