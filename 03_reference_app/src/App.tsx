import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { ProductsPage } from "./pages/ProductsPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { SelectorPage } from "./pages/SelectorPage";
import { IndustriesPage } from "./pages/IndustriesPage";
import { ComparePage } from "./pages/ComparePage";
import { InquiryPage } from "./pages/InquiryPage";
import { AboutPage } from "./pages/AboutPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/selector" element={<SelectorPage />} />
        <Route path="/industries" element={<IndustriesPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/inquiry" element={<InquiryPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
