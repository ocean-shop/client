import type { Metadata } from "next";
import { SEO_NO_INDEX_METADATA } from "@/app/shared/seo/constants/seo.constants";
import { LOGIN_PAGE_CLASS_NAME } from "../constants/login.constants";
import { LoginGoogleCallback } from "./components/login-google-callback/login-google-callback";
import { LOGIN_GOOGLE_METADATA_TITLE } from "./constants/login-google.constants";

export const metadata: Metadata = { ...SEO_NO_INDEX_METADATA, title: LOGIN_GOOGLE_METADATA_TITLE };

/** Google's popup returns here; the page hands the ID token to the login form and closes. */
const LoginGooglePage = () => {
  return (
    <div className={LOGIN_PAGE_CLASS_NAME}>
      <LoginGoogleCallback />
    </div>
  );
};

export default LoginGooglePage;
