import "@fontsource/gloock/400.css";
import "@fontsource-variable/outfit";
import "./styles.css";
import { createRoot } from "react-dom/client";
import { PaginaSabores } from "./components/Sabores";

createRoot(document.getElementById("root")!).render(<PaginaSabores />);
