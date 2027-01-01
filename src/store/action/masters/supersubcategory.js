import { MESSAGE, SUPERSUBCATEGORY } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const super_subcategory_create =
  (formData, navigate) => async (dispatch) => {
    try {
      console.log("chech1452");
      const data = await api.super_subcategory_create(formData);
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const all_super_subcategory_list =
  (formData, navigate) => async (dispatch) => {
    try {
      console.log("chech1452");
      const data = await api.all_super_subcategory_list(formData);
      dispatch({ type: SUPERSUBCATEGORY, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
