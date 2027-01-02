import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/Button';
import { CartReminder } from '../components/CartReminder';
import { formatInrAmount, getAutomaticOfferItemPricing } from '../utils/coupons';

export const Cart: React.FC = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, productOfferDiscount, discountedTotal } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="cart-page min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="mb-4 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Your cart is empty</h2>
        <p className="mb-8 text-sm text-slate-600">You haven't added any products yet.</p>
        <Link to="/shop/all">
          <Button>Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page min-h-screen max-w-7xl mx-auto px-4 py-10 sm:py-12 pb-24 sm:pb-12">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-950 sm:mb-8 sm:text-3xl">Your Shopping Cart</h1>
      <CartReminder />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const pricing = getAutomaticOfferItemPricing(item);
            return (
              <div key={`${item.id}_${item.selectedColorName || ''}_${item.selectedSize || ''}_${item.price}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:gap-4 sm:p-4">
                <img src={item.images[0]} alt={item.name} loading="lazy" decoding="async" width={96} height={96} className="h-20 w-20 rounded-xl bg-slate-100 object-cover sm:h-24 sm:w-24" />

                <div className="flex-1">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-slate-950 sm:text-lg">{item.name}</h3>
                  <p className="text-xs leading-5 text-slate-600 sm:text-sm">
                    {item.category}
                    {item.selectedColorName ? ` • Colour: ${item.selectedColorName}` : ''}
                    {item.selectedSize ? ` • Size: ${item.selectedSize}` : ''}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {pricing.discount > 0 && (
                      <span className="text-xs text-slate-500 line-through">{formatInrAmount(pricing.unitPrice)}</span>
                    )}
                    <span className="font-semibold text-slate-950">{formatInrAmount(pricing.unitOfferPrice)}</span>
                  </div>
                  {pricing.discount > 0 && (
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      Save {formatInrAmount(pricing.unitDiscount)} per item ({pricing.rateLabel} off)
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">
                    <button aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1, item.selectedColorName, item.price, item.selectedSize)} className="flex h-8 w-8 items-center justify-center rounded text-slate-700 hover:bg-white">−</button>
                    <span className="w-8 text-center text-sm font-medium text-slate-950">{item.quantity}</span>
                    <button aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity + 1, item.selectedColorName, item.price, item.selectedSize)} className="flex h-8 w-8 items-center justify-center rounded text-slate-700 hover:bg-white">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.id, item.selectedColorName, item.price, item.selectedSize)} className="text-xs text-slate-500 hover:text-red-600 hover:underline sm:text-sm">Remove</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="sticky top-24 hidden h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:block">
          <h3 className="mb-4 text-xl font-semibold tracking-tight text-slate-950">Order Summary</h3>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatInrAmount(totalPrice)}</span>
            </div>
            {productOfferDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Offer discount</span>
                <span>-{formatInrAmount(productOfferDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-semibold text-slate-950">
              <span>Total to pay</span>
                <span className="text-slate-950">{formatInrAmount(discountedTotal)}</span>
            </div>
          </div>
          <Button className="w-full" size="lg" onClick={handleCheckout}>Proceed to Checkout</Button>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] sm:hidden">
        <div className="mb-2 flex items-center justify-between text-sm text-slate-700">
          <span>Total to pay</span>
          <span className="font-semibold text-slate-950">{formatInrAmount(discountedTotal)}</span>
        </div>
        <Button className="w-full h-11 rounded-xl" onClick={handleCheckout}>Proceed to Checkout</Button>
      </div>
    </div>
  );
};
