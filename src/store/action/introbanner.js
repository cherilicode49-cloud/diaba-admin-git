import { INTROBANNER, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const intro_banner_data = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.intro_banner_data(formData);
    dispatch({ type: INTROBANNER, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const intro_banner_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.intro_banner_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
