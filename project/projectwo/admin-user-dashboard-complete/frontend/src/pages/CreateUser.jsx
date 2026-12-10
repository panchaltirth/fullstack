import { useNavigate } from "react-router-dom";
import UserForm from "../components/UserForm";

export default function CreateUser() {
  const navigate = useNavigate();

  return (
    <UserForm
      mode="create"
      onSuccess={() => navigate("/admin/users")}
      onCancel={() => navigate("/admin/users")}
    />
  );
}
