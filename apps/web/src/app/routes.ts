import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Summon } from "./pages/Summon";
import { StarSeaMap } from "./pages/StarSeaMap";
import { Surfing } from "./pages/Surfing";
import { PinkySwear } from "./pages/PinkySwear";
import { Profile } from "./pages/Profile";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Summon },
      { path: "star-sea", Component: StarSeaMap },
      { path: "surfing", Component: Surfing },
      { path: "pinky-swear", Component: PinkySwear },
      { path: "profile", Component: Profile },
    ],
  },
]);