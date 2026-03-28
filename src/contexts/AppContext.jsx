import React, { createContext, useContext, useMemo } from "react";
import { useAuthState, useDbData } from "../utilities/firebase";

const AuthContext = createContext(null);
const DataContext = createContext(null);

export const AppProvider = ({ children }) => {
  const user = useAuthState();
  const [events] = useDbData("/events");
  const [users] = useDbData("/users");
  const [messages] = useDbData("/messages");

  const authValue = useMemo(() => ({ user }), [user]);
  const dataValue = useMemo(() => ({ events, users, messages }), [events, users, messages]);

  return (
    <AuthContext.Provider value={authValue}>
      <DataContext.Provider value={dataValue}>{children}</DataContext.Provider>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AppProvider");
  return context;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within AppProvider");
  return context;
};
