import { MESSAGE, CURRENCYRATE } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const currency_rates_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.currency_rates_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const currency_rates = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.currency_rates(formData);
      dispatch({ type: CURRENCYRATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};