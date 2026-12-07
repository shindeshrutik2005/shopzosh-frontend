import { applyMiddleware, combineReducers, legacy_createStore } from 'redux';
import { thunk } from 'redux-thunk';
import authReducer from './Auth/Reducer';
import { customerProductReducer } from '../State/Product/Reducer';
import { cartReducer } from '../State/Cart/Reducer';
import { orderReducer } from '../State/Order/Reducer';
import { paymentReducer } from '../State/Payment/Reducer';

const rootReducer = combineReducers({
  auth: authReducer,
  product: customerProductReducer,
  cart: cartReducer,
  order: orderReducer,
  payment: paymentReducer,
});

const store = legacy_createStore(rootReducer, applyMiddleware(thunk));

export default store;
