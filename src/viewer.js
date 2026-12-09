import { createContext, useContext } from 'react';

// Lets any component open the full-screen photo viewer for a milestone.
export const ViewerContext = createContext(() => {});
export const useViewer = () => useContext(ViewerContext);
