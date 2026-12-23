import { signInWithPopup } from "firebase/auth";
import { googleprovider, auth } from "./utils/firebase";

const App = () => {

  const handleGoogleLogin = async() => {
    const data = await signInWithPopup(auth, googleprovider)
    console.log(data)
  }
  return (
    <div className="flex h-screen items-center justify-center bg-gray-200">
      <button onClick={handleGoogleLogin} className="bg-gray-300 px-5 py-2 hover:bg-gray-400 font-mono text-shadow-md rounded-md">
        Continue with google
      </button>
    </div>
  );
};

export default App;