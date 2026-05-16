import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import { setAuthTokenGetter } from "@workspace/api-client-react";

import { CustomCursor } from "./components/CustomCursor";
import { AdminPanel } from "./pages/AdminPanel";
import { MainPage } from "./pages/MainPage";

const queryClient = new QueryClient();

// Setup the API client to use the token from localStorage
setAuthTokenGetter(() => {
  return localStorage.getItem("mh_admin_token");
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="bg-background text-foreground min-h-screen selection:bg-primary/30 selection:text-primary">
          <CustomCursor />
          <Switch>
            <Route path="/admin" component={AdminPanel} />
            <Route path="/" component={MainPage} />
            {/* Catch-all route to redirect to home */}
            <Route>
              <MainPage />
            </Route>
          </Switch>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
