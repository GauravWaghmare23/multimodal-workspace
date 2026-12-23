import { signInWithPopup } from "firebase/auth";
import { googleprovider, auth } from "./utils/firebase";
import api from "./utils/axios";

const App = () => {
  const handleLogin = async (token) => {
    try {
      const { data } = await api.post("/auth/login", { token });
      console.log(data);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const data = await signInWithPopup(auth, googleprovider);
      const token = await data.user.getIdToken();
      await handleLogin(token);
      console.log(data);
    } catch (error) {
      console.error("Google login failed:", error);
    }
  };
  return (
    <div className="flex h-screen items-center justify-center bg-gray-200">
      <button
        onClick={handleGoogleLogin}
        className="bg-gray-300 px-5 py-2 hover:bg-gray-400 font-mono text-shadow-md rounded-md"
      >
        Continue with google
      </button>
    </div>
  );
};

export default App;
