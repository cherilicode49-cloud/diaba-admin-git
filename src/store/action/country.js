import { COUNTRY_LIST, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const create_countrywithcurrency = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.create_countrywithcurrency(formData);
    dispatch({ type: MESSAGE, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    console.log(error , "chehchchc")
    return error?.response?.data;
  }
};
export const update_countrywithcurrency = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.update_countrywithcurrency(formData);
    dispatch({ type: MESSAGE, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const update_countrywithcurrency_price_by = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.update_countrywithcurrency_price_by(formData);
    dispatch({ type: MESSAGE, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const countrywithcurrency_list_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.countrywithcurrency_list_admin(formData);
    dispatch({ type: COUNTRY_LIST, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
