import { setUser, setLoading, setError } from "../state/auth.slice";
import { register, login, getMe } from "../services/auth.api";
import { useDispatch } from "react-redux";

export function useAuth() {
  const dispatch = useDispatch();

  const handleRegister = async ({ email, password, contact, fullname, isSeller = false }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const userData = await register({ email, password, contact, fullname, isSeller });
      dispatch(setUser(userData));
      return userData.user ;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.message ||
        "Registration failed. Please try again.";
      dispatch(setError(message));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogin = async ({ email, password }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const userData = await login({ email, password });
      dispatch(setUser(userData));
      return userData.user ;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.message ||
        "Login failed. Please try again.";
      dispatch(setError(message));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetMe = async () => {
    try{
      dispatch(setLoading(true))
      const data = await getMe()
      dispatch(setUser(data.user))
    }
    catch(err){
      console.log(err)
    }
    finally{
      dispatch(setLoading(false))
    }
    
  }

  return { handleRegister, handleLogin, handleGetMe };
}



