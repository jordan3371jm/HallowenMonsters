import React from "react";
import ReactDOM from "react-dom/client";
// Caratteri inclusi nel pacchetto (nessun download esterno): testi, titoli e logo
import "@fontsource-variable/nunito/wght.css";
import "@fontsource/lilita-one/400.css";
import "@fontsource/creepster/400.css";
import "./index.css";
import App from "./App.tsx";
import { preloadAllMonsterIcons } from "./data/monsterPNGIcons";

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);

// Precarica in background tutte le icone dei mostri (prima quelle della home)
preloadAllMonsterIcons(["gattojella", "sovranozucca", "criofante"]);
