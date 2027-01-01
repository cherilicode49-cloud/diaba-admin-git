import { combineReducers } from "redux";
import layoutReducer from "./layout";
import masterReducer from "./master";
import productReducer from "./product";
import vendorReducer from "./vendor";
import customerReducer from "./customer";
import orderReducer from "./order";
import vendorPanelReducer from "./vendorpanel/product";
const reducers = combineReducers({
  layout: layoutReducer,
  master: masterReducer,
  product: productReducer,
  vendor: vendorReducer,
  vendorpanel: vendorPanelReducer,
  customer: customerReducer,
  order: orderReducer,
});

export type RootState = ReturnType<typeof reducers>;
export default reducers;
