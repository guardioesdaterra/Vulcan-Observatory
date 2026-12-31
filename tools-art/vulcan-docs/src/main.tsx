import React from "react";
import ReactDOM from "react-dom/client";
import { MantineProvider, createTheme } from "@mantine/core";
import "@mantine/core/styles.css";
import Root from "./Root";
import "./styles/vulcanic.css";

const theme = createTheme({
  primaryColor: "vulcao",
  primaryShade: { light: 6, dark: 5 },
  fontFamily: "'Inter Tight', system-ui, sans-serif",
  headings: { fontFamily: "'Instrument Serif', Georgia, serif" },
  colors: {
    vulcao: [
      "#ffe9e2",
      "#ffd0c2",
      "#ffa78e",
      "#ff7c58",
      "#ff5b30",
      "#ff4b1f",
      "#d1380e",
      "#a82c0b",
      "#7d2108",
      "#541505",
    ],
    dark: [
      "#f5efe8",
      "#d9d2cb",
      "#a8a09a",
      "#7c746f",
      "#3a3330",
      "#241f1c",
      "#1a1716",
      "#121010",
      "#0a0a0a",
      "#050505",
    ],
  },
  defaultRadius: "md",
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="dark">
      <Root />
    </MantineProvider>
  </React.StrictMode>,
);
