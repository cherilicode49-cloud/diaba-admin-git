import {
  ALL_PRODUCT_TAG_LIST,
  MESSAGE,
  PENDING_PRODUCTS,
  PRODUCT_DETAIL,
  PRODUCT_DETAIL_VENDOR,
  PRODUCT_MODEL_UPDATE,
  PRODUCT_ORDER,
  PRODUCT_TAG_LIST,
  PRODUCT_VARIENT_UPDATE,
  PRODUCT_VENDOR_PRICE,
  PRODUCT_VENDOR_PRICE_UPDATE,
  PRODUCTS,
  PRODUCTS_COUNTRY_LIST,
  PRODUCTS_REVIEW,
} from "../constants/index.js";
import * as api from "../api/index.js";

export const product_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_delete = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_delete(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_product_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_product_list(formData);
    dispatch({ type: PRODUCTS, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const vendor_list_category_subcategory =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_list_category_subcategory(formData);
      dispatch({ type: PRODUCT_DETAIL_VENDOR, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_detail_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_detail_admin(formData);
      dispatch({ type: PRODUCT_DETAIL, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_status_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_status_update(formData);
      dispatch({ type: MESSAGE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_model_status_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_model_status_update(formData);
      dispatch({ type: MESSAGE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_variant_status_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_variant_status_update(formData);
      dispatch({ type: MESSAGE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_vendor_status_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_vendor_status_update(formData);
      dispatch({ type: MESSAGE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const vendor_product_price_create =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_product_price_create(formData);
      dispatch({ type: PRODUCT_VENDOR_PRICE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_order_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_order_list(formData);
    dispatch({ type: PRODUCT_ORDER, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const model_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.model_update(formData);
    dispatch({ type: PRODUCT_MODEL_UPDATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const variant_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.variant_update(formData);
    dispatch({ type: PRODUCT_VARIENT_UPDATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const vendor_variant_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_variant_update(formData);
      dispatch({ type: PRODUCT_VENDOR_PRICE_UPDATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const pending_product_verification_list_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.pending_product_verification_list_admin(formData);
      dispatch({ type: PENDING_PRODUCTS, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const product_verification_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_verification_update(formData);
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const review_create_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.review_create_admin(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const product_review_list_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.product_review_list_admin(formData);
      dispatch({ type: PRODUCTS_REVIEW, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const all_product_country = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_product_country(formData);
    dispatch({ type: PRODUCTS_COUNTRY_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const product_tag_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_tag_list(formData);
    dispatch({ type: PRODUCT_TAG_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const tag_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.tag_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_product_tag_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_product_tag_list(formData);
    dispatch({ type: ALL_PRODUCT_TAG_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });

    return error?.response?.data;
  }
};

export const product_tag_delete = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_tag_delete(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const product_tag_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_tag_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const product_inquiry_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_inquiry_status_update(formData);
    dispatch({ type: PRODUCT_INQUIRY_STATUS_UPDATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const product_inquiry_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_inquiry_list(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const bulk_upload = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.bulk_upload(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const bulk_upload_submit = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.bulk_upload_submit(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_bulk_product_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_bulk_product_list(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const yiwu_go_product_list_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.yiwu_go_product_list_admin(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
