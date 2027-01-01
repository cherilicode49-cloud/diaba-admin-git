import { DELIVERYDAYS, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const all_delivery_days_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_delivery_days_list(formData);
    dispatch({ type: DELIVERYDAYS, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const delivery_days_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.delivery_days_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
