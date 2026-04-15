import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';   // 🔥 auth add
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class CartComponent implements OnInit {

  cartItems: any[] = [];
  total: number = 0;

  constructor(public cart: CartService) {}

  ngOnInit() {

    // 🛒 CART DATA
    this.cart.cart$.subscribe((data) => {
      this.cartItems = data;
      this.total = this.cart.getTotal();
    });

  }

  // 🔥 PLACE ORDER (FINAL)
  async placeOrder() {

    if (this.cartItems.length === 0) {
      alert("Cart is empty ❌");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      alert("Please login first ❌");
      return;
    }

    const orderData = {
  userId: user.uid,
  userName: user.displayName || user.email || "Unknown",  // 🔥 ADD THIS
  totalPrice: this.total,
  status: "pending",
  createdAt: new Date(),
  items: this.cartItems
};

    console.log("ORDER DATA:", orderData);

    try {
      await addDoc(collection(db, 'orders'), orderData);

      alert("Order Placed Successfully ✅");

      // 🧹 CLEAR CART
      this.cartItems = [];
      this.cart['cartItems'] = [];
      this.cart['cartSubject'].next([]);

    } catch (error) {
      console.error("Order Error:", error);
    }

  }

}