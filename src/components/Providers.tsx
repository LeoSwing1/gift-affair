"use client";
import { CartProvider } from "@/context/CartContext";
import RouteTransition from "@/components/RouteTransition";
export default function Providers({ children }: { children: React.ReactNode }) {
  return <CartProvider><RouteTransition />{children}</CartProvider>;
}
