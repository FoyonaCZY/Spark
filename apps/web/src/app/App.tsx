import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "sonner";
import { AppSessionProvider } from "./context/AppSessionContext";

export default function App() {
  return (
    <>
      <AppSessionProvider>
        <RouterProvider router={router} />
      </AppSessionProvider>
      <Toaster position="top-center" richColors theme="light" />
    </>
  );
}
