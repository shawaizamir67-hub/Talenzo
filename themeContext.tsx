import React, { createContext, useState, useEffect, ReactNode } from "react";
import { Appearance } from "react-native";
import { db, auth } from "../firebase/firebaseConfig";
import { doc, updateDoc, getDoc } from "firebase/firestore";

export const ThemeContext = createContext<any>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    loadUserTheme();
  }, []);

  async function loadUserTheme() {
    const user = auth.currentUser;
    if (!user) return;

    const snap = await getDoc(doc(db, "users", user.uid));
    const data: any = snap.data();

    if (!data || !data.theme) {
      setTheme("system");
      return;
    }

    if (data.theme === "system") {
      const system = Appearance.getColorScheme();
      setTheme(system || "light");
    } else {
      setTheme(data.theme);
    }
  }

  async function updateTheme(newTheme: string) {
    const user = auth.currentUser;
    if (!user) return;

    setTheme(newTheme === "system" ? Appearance.getColorScheme() || "light" : newTheme);

    await updateDoc(doc(db, "users", user.uid), {
      theme: newTheme,
    });
  }

  return (
    <ThemeContext.Provider value={{ theme, updateTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
