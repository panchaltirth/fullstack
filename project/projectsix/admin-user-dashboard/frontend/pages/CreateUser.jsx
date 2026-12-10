import { useNavigate } from "react-router-dom";
import UserForm from "../components/UserForm";

export default function CreateUser() {
  const navigate = useNavigate();

  return (
    <UserForm
      mode="create"
      onSuccess={(user) => {
        navigate(`/admin/users/${user.id}/edit`);
      }}
      onCancel={() => navigate("/admin/users")}
    />
  );
}
