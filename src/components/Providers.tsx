"use client";
import { CartProvider } from "@/context/CartContext";
import RouteTransition from "@/components/RouteTransition";
import Interactive from "@/components/Interactive";
export default function Providers({ children }: { children: React.ReactNode }) {
  return <CartProvider><RouteTransition /><Interactive />{children}</CartProvider>;
}
