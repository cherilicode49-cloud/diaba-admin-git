import { MESSAGE, TRANSACTION_LIST } from "../constants/index.js";
import * as api from "../api/index.js";

export const all_transaction_list_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.all_transaction_list_admin(formData);
      dispatch({ type: TRANSACTION_LIST, payload: data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const cash_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.cash_status_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
