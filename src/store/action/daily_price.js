import { CUSTOMER, CUSTOMER_DETAIL, DAILYPRICE, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const daily_price = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.daily_price(formData);
    dispatch({ type: DAILYPRICE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
