import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { FormsModule } from '@angular/forms';

declare var Razorpay: any;

@Component({
  selector: 'app-cart',
  templateUrl: './cart.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class CartComponent implements OnInit {

  cartItems: any[] = [];
  total: number = 0;
  loading: boolean = false; // 🔥 NEW (prevent double click)

  constructor(
    public cart: CartService,
    private notification: NotificationService
  ) {}

  ngOnInit() {
    this.cart.cart$.subscribe((data: any[]) => {
      this.cartItems = data;
      this.total = this.cart.getTotal();
    });
  }

  // ==============================
  // 💳 PAY NOW (RAZORPAY)
  // ==============================
  payNow() {

    if (this.loading) return; // 🔥 prevent double click

    if (this.cartItems.length === 0) {
      alert("Cart is empty ❌");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      alert("Please login first ❌");
      return;
    }

    this.loading = true;

    const options = {
      key: "rzp_test_Sgp2IMtYFXlEvu",
      amount: this.total * 100,
      currency: "INR",
      name: "Surat Cafe",
      description: "Food Order Payment",

      handler: (response: any) => {
        console.log("PAYMENT SUCCESS:", response);
        this.placeOrder(response.razorpay_payment_id);
      },

      modal: {
        ondismiss: () => {
          this.loading = false;
          alert("Payment cancelled ❌");
        }
      },

      prefill: {
        name: user.email?.split('@')[0] || "Customer",
        email: user.email,
        contact: "9999999999"
      },

      theme: {
        color: "#0d6efd"
      }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  }

  // ==============================
  // 🛒 SAVE ORDER AFTER PAYMENT
  // ==============================
  async placeOrder(paymentId: string) {

    const user = auth.currentUser;
    if (!user) return;

    const now = new Date();
    const cancelUntil = new Date(now.getTime() + 5 * 60 * 1000);

    const orderData = {
      userId: user.uid,
      userEmail: user.email,
      userName: user.email?.split('@')[0] || "Guest",

      totalPrice: this.total,
      status: "pending",

      paymentId: paymentId, // 🔥 IMPORTANT
      paymentStatus: "paid", // 🔥 NEW

      createdAt: now,
      cancelUntil: cancelUntil,

      items: this.cartItems
    };

    try {

      // ✅ SAVE ORDER
      await addDoc(collection(db, 'orders'), orderData);

      // 🔔 CUSTOMER NOTIFICATION
      await this.notification.addNotification(
        "✅ Payment Successful & Order Placed",
        "order",
        user.email || ''
      );

      // 🔔 ADMIN NOTIFICATION
      await this.notification.addNotification(
        "🆕 New Paid Order Received",
        "order",
        "shivam21@gmail.com"
      );

      alert("🎉 Payment Successful & Order Placed");

      // 🧹 CLEAR CART
      this.clearCart();

    } catch (error) {
      console.error("❌ Order Error:", error);
      alert("Order failed ❌");
    }

    this.loading = false;
  }

  // ==============================
  // 🧹 CLEAR CART (CLEAN CODE)
  // ==============================
  clearCart() {
    this.cartItems = [];
    this.cart['cartItems'] = [];
    this.cart['cartSubject'].next([]);
  }
}
