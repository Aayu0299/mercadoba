import { useGoogleLogin } from "@react-oauth/google";
import { useEffect, useState } from "react";
import axios from "axios";
import { FcGoogle } from "react-icons/fc";
import { useTranslations } from "next-intl";
import { checkSocialSignup } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { DEVICE_TYPE, ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { handlelogin, updateSocialInfo } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { setCookie } from "cookies-next";

//---------function for google social api call----------
function GoogleSocialLogin({ userType }) {
  const t = useTranslations();
  const dispatch = useDispatch();

  const { setLoading } = useLoader();
  const router = useRouter();

  const [user, setUser] = useState({});
  const [profile, setProfile] = useState({});

  // Social Login with google
  const handleLogin = useGoogleLogin({
    onSuccess: (codeResponse) => setUser(codeResponse),
    onError: (error) => console.log("Login Failed:", error),
  });

  useEffect(() => {
    if (user?.access_token) {
      axios
        .get(
          `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${user.access_token}`,
          {
            headers: {
              Authorization: `Bearer ${user.access_token}`,
              Accept: "application/json",
            },
          }
        )
        .then((res) => {
          setProfile(res.data);
        })
        .catch((err) => err);
    }
  }, [user]);

  useEffect(() => {
    if (profile?.email) {
      const verifySocialSignup = async () => {
        const postData = new URLSearchParams();
        postData.append("email", profile.email);
        postData.append("full_name", profile.name);
        postData.append("user_type", userType);
        postData.append("social_id", profile.id);
        postData.append("social_type", 1);
        postData.append("signup_from", DEVICE_TYPE.TYPE);
        postData.append("profile_image", profile?.picture);

        let deviceToken = "";
        if (typeof window !== "undefined") {
          deviceToken = localStorage.getItem(
            process.env.NEXT_PUBLIC_DEVICE_TOKEN
          );
        }

        if (!deviceToken) {
          const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
          deviceToken = uint32.toString(32);
          localStorage.setItem(
            process.env.NEXT_PUBLIC_DEVICE_TOKEN,
            deviceToken
          );
        }

        postData.append("device_token", deviceToken);

        try {
          setLoading(true);
          const response = await checkSocialSignup(postData);
          if (response?.status_code == STATUS_CODES.SUCCESS) {
            if (response?.data?.social_status == 1) {
              const userDetails = response?.data?.user_detail;
              const businessInfo = response?.data?.business_info;
              const hasBusinessValues = Object.keys(businessInfo).length !== 0;
              setCookie("isAuthenticated", userDetails?.authtoken);
              setCookie("userData", userDetails);
              setCookie("userResponse", response?.data);
              dispatch(handlelogin(response.data));

              // if (userDetails?.user_type == USER_TYPE.SELLER) {
              //   router.push(ROUTES.SELLER_NEW_ORDER);
              //   console.log("userDetails innerrr", userDetails);
              // } else {
              //   console.log("userDetails outer", userDetails);
              //   router.push(ROUTES.HOME);
              // }
              setTimeout(() => {
                location.reload();
              }, 1000);
            } else {
              router.push(ROUTES.SOCIAL_EMAIL);
              dispatch(updateSocialInfo({ ...profile, userType }));
            }
          }
          setLoading(false);
        } catch (error) {
          setLoading(false);
        }
      };

      verifySocialSignup();
    }
  }, [profile, userType, dispatch, router, setLoading]);

  return (
    <>
      <button
        onClick={() => handleLogin()}
        className="flex items-center justify-center border border-gray-300 py-2 rounded-sm hover:bg-[#F0F8FF] p-2"
      >
        <FcGoogle className="w-4 h-4 mr-2" />
        <span className="text-[12px] text-[#3c4043] font-medium">
          {t("SIGN_IN_WITH_GOOGLE")}
        </span>
      </button>
    </>
  );
}
export default GoogleSocialLogin;
