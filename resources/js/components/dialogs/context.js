import { createContext, useContext } from 'react';

export const DialogContext = createContext({ openRequest() {}, openOrders() {}, openSearch() {} });
export const useDialogs = () => useContext(DialogContext);
