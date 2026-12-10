import { createContext, useContext } from "react";
const UserContext = createContext();
function App() {
  const user = {
    name: "Peter Parker",
    age: 25,
  };

  return (
    <UserContext.Provider value={user}>
      <Dashboard />
    </UserContext.Provider>
  );
}

function Dashboard() {
  return <Profile />;
}

function Profile() {
  const user = useContext(UserContext);

  return (
    <>
      <h1>{user.name}</h1>
    </>
  );
}

export default App;
