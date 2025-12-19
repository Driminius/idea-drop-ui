import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { registerUser } from "@/api/auth";
import { useAuth } from "@/context/AuthContext";

/**
 * we're importing useNavigate, useMutation, registerUser, useAuth
 * because we're using axios and authenticate now, we'll need an accessToken
 */

export const Route = createFileRoute("/(auth)/register/")({
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate(); // after register change to different page
  const { setAccessToken, setUser } = useAuth(); // we're using Context API and now we can desctructure this data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // all this is provided by TanStack Query
  const { mutateAsync, isPending } = useMutation({
    mutationFn: registerUser, // call the hook we created in auth.ts
    onSuccess: (data) => {
      setAccessToken(data.accessToken);
      setUser(data.user);
      navigate({ to: "/ideas" });
    },
    onError: (err: any) => {
      setError(err.message);
    },
  }); // remmeber this is coming from TanStack Query

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await mutateAsync({ name, email, password });
    } catch (err: any) {
      console.log(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Register</h1>
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray rounded-md p-2"
          autoComplete="off"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-gray rounded-md p-2"
          autoComplete="off"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray rounded-md p-2"
          autoComplete="off"
        />
        <button
          className="bg-blue-600 text-white font-semibold px-4 
        py-2 rounded-md w-full hover:bg-blue-700 disabled:opacity-50"
          disabled={isPending} // disables button if clicked
        >
          {isPending ? "Registering... " : "Register"}
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        Already have an account?{" "}
        <Link to="/login" className="text-blue-600 hover:underline font-medium">
          Login
        </Link>
      </p>
    </div>
  );
}
