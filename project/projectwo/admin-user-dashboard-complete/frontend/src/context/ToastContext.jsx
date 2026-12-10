import { createContext, useContext, useMemo, useState } from "react";
const C = createContext(null);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const show = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, message, type }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3000);
  };
  return (
    <C.Provider value={useMemo(() => ({ show }), [items])}>
      {children}
      <div className="toast-stack">
        {items.map((i) => (
          <div key={i.id} className={`toast ${i.type}`}>
            {i.message}
          </div>
        ))}
      </div>
    </C.Provider>
  );
}
export const useToast = () => useContext(C);
