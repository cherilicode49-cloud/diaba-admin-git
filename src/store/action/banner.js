import * as api from "../api/index.js";
import { BANNER_LIST_ADMIN, BANNER_CREATE_UPDATE } from "../constants/index.js";

export const banner_list_admin = (formData) => async (dispatch) => {
  try {
    const data = await api.banner_list_admin(formData);
    dispatch({ type: BANNER_LIST_ADMIN, payload: data?.data });
    return data;
  } catch (error) {
    console.error("Error fetching banner list:", error);
    return error.response;
  }
};

export const banner_create_update = (formData) => async (dispatch) => {
  try {
    const data = await api.banner_create_update(formData);
    dispatch({ type: BANNER_CREATE_UPDATE, payload: data?.data });
    return data;
  } catch (error) {
    console.error("Error creating/updating banner:", error);
    return error.response;
  }
};
