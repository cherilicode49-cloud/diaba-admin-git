// import React from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '@/contexts/AuthContext';

// interface ProtectedRouteProps {
//   children: React.ReactNode;
//   allowedRoles: string[];
// }

// export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
//   children,
//   allowedRoles
// }) => {
//   const { user, loading } = useAuth();

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (!user) {
//     return <Navigate to="/" replace />;
//   }

//   if (!allowedRoles.includes(user.role)) {
//     return <Navigate to="/" replace />;
//   }

//   return <>{children}</>;
// };

import React, { useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/reducers";
import * as Action from "@/store/action/auth";
import { bindActionCreators } from "redux";
import { PROFILE, ROLE, RIGHT } from "@/store/constants";
import { saveAuthTokens, clearAuthTokens } from "@/config/api.config";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
  state: any;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  // const { user, loading } = useAuth();
  const location = useLocation();
  const dispatch = useDispatch();
  const { userType } = useParams<{ userType: string }>();
  // const navigate = useNavigate()
  const [loading, setLoading] = useState(true);
  const { admin_login, vendor_login, chat_agent_login } = bindActionCreators(
    Action,
    dispatch
  );
  const user = useSelector((state: RootState) => state?.layout?.user);
  const role = useSelector((state: RootState) => state?.layout?.role);

  React.useEffect(() => {
    // If user is null/undefined, wait until it's set
    if (user !== undefined) {
      setLoading(false);
    }
  }, [user]);
  React.useEffect(() => {
    const checkUser = async () => {
      const loginDetails = JSON.parse(sessionStorage.getItem("loginDetails"));
      const data = JSON.parse(sessionStorage.getItem("data"));
      // console.log( loginedDetails?.role ,"fddfdsds")
      try {
        setLoading(true);
        const userData = data?.vendor_name
          ? vendor_login
          : data?.role === "chatagent"
          ? chat_agent_login
          : admin_login;
        console.log(data, "newData");
        const response = await userData(
          JSON.parse(sessionStorage.getItem("loginDetails"))
        );
        if (response?.status == 200) {
          dispatch({ type: PROFILE, payload: response?.data?.data });
          dispatch({
            type: ROLE,
            payload: data?.vendor_name
              ? response?.data?.role
              : response?.data?.data?.role,
          });
          dispatch({ type: RIGHT, payload: response?.data?.rights });
          saveAuthTokens({
            access_token: response?.data?.access_token,
            refresh_token: response?.data?.refresh_token,
            token: response?.data?.token,
          });
          sessionStorage.setItem(
            "data",
            JSON.stringify({
              ...(response?.data?.data || {}),
              token: response?.data?.token,
              access_token: response?.data?.access_token,
              refresh_token: response?.data?.refresh_token,
            })
          );
          // sessionStorage.setItem("remember_me", data?.get("remember_me"))
          sessionStorage.setItem("loginDetails", JSON.stringify(loginDetails));
          // const from =
          //   location?.state?.from?.pathname ||
          //   `/dashboard/${response?.data?.data?.role}`;
          // navigate(from, { replace: true });
        } else {
          <Navigate to="/" replace />;
          clearAuthTokens();
          sessionStorage.setItem("data", "{}");
          sessionStorage.setItem("loginDetails", "{}");
          dispatch({ type: PROFILE, payload: null });
          dispatch({ type: ROLE, payload: null });
        }

        console.log(response, ":sdfdfsdfsd");
      } catch (err: any) {
        <Navigate to="/" replace />;
        clearAuthTokens();
        sessionStorage.setItem("data", "{}");
        sessionStorage.setItem("loginDetails", "{}");
        dispatch({ type: PROFILE, payload: null });
        dispatch({ type: ROLE, payload: null });
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login page, preserving the location they came from
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  console.log(user, allowedRoles, role, "UserLogin");

  // if (!allowedRoles.includes(user.role)) {
  if (!allowedRoles.includes(role)) {
    // Redirect to unauthorized page or home
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
