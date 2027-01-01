import { CUSTOMER, CUSTOMER_DETAIL, CUSTOMER_FILTER_COUNTRY, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const customer_list_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.customer_list_admin(formData);
    dispatch({ type: CUSTOMER, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const customer_detail_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.customer_detail_admin(formData);
    dispatch({ type: CUSTOMER_DETAIL, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const country_list_customer_filter = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.country_list_customer_filter(formData);
    dispatch({ type: CUSTOMER_FILTER_COUNTRY, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
