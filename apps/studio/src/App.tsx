import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { TooltipProvider } from "@softmodeler/ui-kit";
import { WelcomePage } from "./pages/WelcomePage.js";
import { EditorPage } from "./pages/EditorPage.js";

export function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
