import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { TooltipProvider } from "@softmodeler/ui-kit";
import { WelcomePage } from "./pages/WelcomePage.js";
import { AppHomePage } from "./pages/AppHomePage.js";
import { AppEditorPage } from "./pages/AppEditorPage.js";

export function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="/app" element={<WelcomePage />} />
          <Route path="/app/:appId" element={<AppHomePage />} />
          <Route path="/app/:appId/model/:modelId" element={<AppEditorPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
