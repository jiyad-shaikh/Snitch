import { setUser, setLoading, setError } from "../state/auth.slice";
import { register } from "../services/auth.api";
import { useDispatch } from "react-redux";

export function useAuth() {
  const dispatch = useDispatch();

  const handleRegister = async ({ email, password, contact, fullname, isSeller = false }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const userData = await register({ email, password, contact, fullname, isSeller });
      dispatch(setUser(userData));
    } catch (error) {
      dispatch(setError(error.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return { handleRegister };
}