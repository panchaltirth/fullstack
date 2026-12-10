import { createContext, useContext } from "react";

const UserContext = createContext();

function App() {
  return (
    <UserContext.Provider value="Peter Parker">
      <Profile />

      <AdminSection />
    </UserContext.Provider>
  );
}

function Profile() {
  const user = useContext(UserContext);

  return <h1>Profile: {user}</h1>;//peter parker
}

function AdminSection() {
  return (
    <UserContext.Provider value="Tony Stark">
      <AdminProfile />
    </UserContext.Provider>
  );
}

function AdminProfile() {
  const user = useContext(UserContext);

  return <h1>Admin Profile: {user}</h1>;//tony stark
}

export default App;
