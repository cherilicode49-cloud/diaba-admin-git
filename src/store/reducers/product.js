import * as actionType from "../constants/index";

const productReducer = (state = { productData: null }, action) => {
  switch (action.type) {
    case actionType.PRODUCTS:
      return { ...state, product_list: action.payload };
    case actionType.PRODUCTS_COUNTRY_LIST:
      return { ...state, product_country_list: action.payload };
    default:
      return state;
  }
};

export default productReducer;
