import { useContext } from "react";
import { ThemeContext } from "../context/themeContext";
import { lightColors, darkColors } from "../theme/colors";

export function useAppTheme() {
  const { theme, updateTheme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkColors : lightColors;

  return {
    theme,
    colors,
    isDark: theme === "dark",
    updateTheme,
  };
}
