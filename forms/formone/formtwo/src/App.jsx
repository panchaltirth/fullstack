import { useState } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";
import { UserProfile } from "./useStatePractice/useStateone";
import AdminManagement from "./useStatePractice/useStatecodetwo";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <AdminManagement />
    </>
  );
}

export default App;
