import React from 'react';
import CustomerRouter from './Routers/CustomerRouter';
import { ShopProvider } from './context/ShopContext';

function App() {
  return (
    <ShopProvider>
      <div className="">
        <CustomerRouter />
      </div>
    </ShopProvider>
  );
}

export default App;