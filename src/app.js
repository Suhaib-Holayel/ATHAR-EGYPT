import { createContext, useContext } from 'react';

// Actions any component may need: open a plaque, a tool page, a toast, the photo viewer.
export const AppContext = createContext({});
export const useApp = () => useContext(AppContext);
