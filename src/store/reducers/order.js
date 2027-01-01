import * as actionType from "../constants/index";

const orderReducer = (state = { orderData: null }, action) => {
  switch (action.type) {
    case actionType.ORDER_LIST:
      return { ...state, order_list: action.payload };
    default:
      return state;
  }
};

export default orderReducer;
