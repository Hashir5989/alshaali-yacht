"use client";

import { createContext, useContext } from "react";

const SiteConfigContext = createContext({
  navigation: null,
  headerSettings: null,
  footerSettings: null,
});

export function SiteConfigProvider({ initialData = null, children }) {
  const value = {
    navigation: initialData?.navigation || null,
    headerSettings: initialData?.headerSettings || null,
    footerSettings: initialData?.footerSettings || null,
  };

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
