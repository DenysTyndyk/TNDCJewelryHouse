import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Home, Categories, Contact, Cart, About , AppLayout, Login,Register,Account, VerifyEmail, ForgotPassword, ResetPassword,Product, Checkout, OrderDetails, Search, AdminLayout, AdminProducts, AdminProductForm, AdminRates, Privacy, Favorites} from './pages'
import { AdminRoute } from './components'
import {CartProvider,AuthProvider,LanguageProvider,TrackingProvider,CurrencyProvider, FavoritesProvider} from './context'
function App() {
  return (
    <LanguageProvider>
    <CurrencyProvider>
    <AuthProvider>
      {/* Tracking needs auth (consent, token); the cart needs tracking (AddToCart events). */}
      <TrackingProvider>
        <FavoritesProvider>
        <CartProvider>

    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/search" element={<Search />} />
        <Route path="/products/:slug" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders/:number" element={<OrderDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<Account />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="products" replace />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id" element={<AdminProductForm />} />
            <Route element={<AdminRoute roles={['Admin']} />}>
              <Route path="rates" element={<AdminRates />} />
            </Route>
          </Route>
        </Route>
        </Route>
      </Routes>
    </BrowserRouter>
        </CartProvider>
        </FavoritesProvider>
      </TrackingProvider>
    </AuthProvider>
    </CurrencyProvider>
    </LanguageProvider>
  )
}

export default App