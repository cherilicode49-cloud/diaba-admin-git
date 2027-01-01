import {
  ADMINRQSFORM,
  MESSAGE,
  PROFILE,
  VENDORDETAIL,
  VENDORLIST,
  VENDORNAME,
  VENDORORDER,
  VENDORORDERPANEL,
  VENDORPENDINGPAYMENT,
  VENDORPRODUCT,
  VENDORREVENUE,
  VENDORTOTALINCOME,
  VENDORTOTALPAYOUT,
  VENDORTRANCREATE,
  VENDORTRANLIST,
} from "../constants/index.js";
import * as api from "../api/index.js";

export const vendor_register = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_register(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_credentials_resend = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_credentials_resend(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_vendor_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_vendor_list(formData);
    dispatch({ type: VENDORLIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const vendor_name_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_name_list(formData);
    dispatch({ type: VENDORNAME, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_product_request_list =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.all_product_request_list(formData);
      dispatch({ type: ADMINRQSFORM, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_request_status_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_request_status_update(formData);
      dispatch({ type: MESSAGE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const vendor_approve_reject =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_approve_reject(formData);
      dispatch({ type: MESSAGE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_detail_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_detail_admin(formData);
      dispatch({ type: VENDORDETAIL, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_order_list =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_order_list(formData);
      dispatch({ type: VENDORORDER, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_order_list_vendor =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_order_list_vendor(formData);
      dispatch({ type: VENDORORDERPANEL, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_product_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_product_admin(formData);
      dispatch({ type: VENDORPRODUCT, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
// export const vendor_transaction_create =
//   (formData, navigate) => async (dispatch) => {
//     try {
//       const data = await api.vendor_transaction_create(formData);
//       dispatch({ type: VENDORTRANCREATE, payload: data?.data });
//       return data;
//     } catch (error) {
//       dispatch({ type: MESSAGE, payload: error?.response?.data });
//       return error?.response?.data;
//     }
//   };
// export const vendor_transaction_list =
//   (formData, navigate) => async (dispatch) => {
//     try {
//       const data = await api.vendor_transaction_list(formData);
//       dispatch({ type: VENDORTRANLIST, payload: data?.data });
//       return data;
//     } catch (error) {
//       dispatch({ type: MESSAGE, payload: error?.response?.data });
//       return error?.response?.data;
//     }
//   };
export const vendor_payment_track_create =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_payment_track_create(formData);
      dispatch({ type: VENDORTRANCREATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_payment_track_list =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_payment_track_list(formData);
      dispatch({ type: VENDORTRANLIST, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_payment_track_delete =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_payment_track_delete(formData);
      dispatch({ type: VENDORTRANCREATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_total_income =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_total_income(formData);
      dispatch({ type: VENDORTOTALINCOME, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_total_payout =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_total_payout(formData);
      dispatch({ type: VENDORTOTALPAYOUT, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const vendor_pending_payment =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_pending_payment(formData);
      dispatch({ type: VENDORPENDINGPAYMENT, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
