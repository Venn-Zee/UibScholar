import { Redirect } from "expo-router";

// Fitur ajukan penelitian dinonaktifkan dari tampilan pengguna.
export default function SubmitResearch() {
  return <Redirect href="/home" />;
}
