import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { createStore, applyMiddleware, compose } from "redux";
import { thunk } from "redux-thunk";
import reducers from "./store/reducers/index.ts";
import "./index.css";
import GoogleTranslate from "./components/GoogleTranslate";

const root = ReactDOM.createRoot(document.getElementById("root"));
const store = createStore(reducers, compose(applyMiddleware(thunk)));
root.render(
  // <React.StrictMode>
  <Provider store={store}>
    {/* <BrowserRouter> */}
    {/* <LanguageSelector /> */}
    <GoogleTranslate />
    <App />
    {/* </BrowserRouter> */}
  </Provider>
  // </React.StrictMode>
);
// createRoot(document.getElementById("root")!).render(<App />);
