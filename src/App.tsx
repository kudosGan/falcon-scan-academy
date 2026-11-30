import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import LessonPage from "./pages/LessonPage";
import NotFound from "./pages/NotFound";
import Progress from "./pages/Progress";
import Certificate from "./pages/Certificate";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="progress" element={<Progress />} />
        <Route path="certificate" element={<Certificate />} />
        <Route path=":slug" element={<LessonPage />} />
        <Route path=":slug/:section" element={<LessonPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
