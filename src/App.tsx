import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Store from "@/pages/Store";
import Binder from "@/pages/Binder";
import Duplicates from "@/pages/Duplicates";
import Leaderboard from "@/pages/Leaderboard";
import Showcase from "@/pages/Showcase";
import Wishlist from "@/pages/Wishlist";
import MiniGames from "@/pages/MiniGames";
import Soaple from "@/pages/Soaple";
import SpinWheel from "@/pages/SpinWheel";
import { CardImagesProvider } from "@/contexts/CardImagesContext";
import { CollectionProvider, useCollectionContext } from "@/contexts/CollectionContext";
import { UsernameModal } from "@/components/UsernameModal";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/store" component={Store} />
      <Route path="/binder" component={Binder} />
      <Route path="/duplicates" component={Duplicates} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/showcase" component={Showcase} />
      <Route path="/wishlist" component={Wishlist} />
      <Route path="/mini-games/soaple" component={Soaple} />
      <Route path="/mini-games/spin" component={SpinWheel} />
      <Route path="/mini-games" component={MiniGames} />
      <Route component={NotFound} />
    </Switch>
  );
}

function FirstRunUsername() {
  const { username, hydrated, saveUsername } = useCollectionContext();
  return <UsernameModal isOpen={hydrated && !username} onSave={saveUsername} />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CardImagesProvider>
        <CollectionProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <FirstRunUsername />
            <Toaster />
          </TooltipProvider>
        </CollectionProvider>
      </CardImagesProvider>
    </QueryClientProvider>
  );
}

export default App;
