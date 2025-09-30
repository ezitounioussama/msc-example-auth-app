import { Routes, Route } from "react-router-dom";
import { Header } from "./components/header/Header";
import { AuthenticationImage } from "./components/login/Login";

function HomePage() {
  return (
    <div>
      <h1>Welcome to the Home Page</h1>
      <p>This is the main content area.</p>
    </div>
  );
}

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthenticationImage />} />
      </Routes>
    </>
  );
}

export default App;
