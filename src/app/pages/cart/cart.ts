import { Component, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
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

  // 🔥 NEW (users)
  users: any[] = [];
  selectedUserId: string = '';

  constructor(public cart: CartService, private zone: NgZone) {}

  ngOnInit() {

    // 🛒 CART DATA
    this.cart.cart$.subscribe((data) => {
      this.cartItems = data;
      this.total = this.cart.getTotal();
    });

    // 👤 USERS LOAD
    onSnapshot(collection(db, 'users'), (snapshot) => {
      this.zone.run(() => {
        this.users = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      });
    });

  }

  // 🔥 PLACE ORDER
  async placeOrder() {

    if (this.cartItems.length === 0) {
      alert("Cart is empty ❌");
      return;
    }

    if (!this.selectedUserId) {
      alert("Please select user ❌");
      return;
    }

    const orderData = {
      userId: this.selectedUserId, // 🔥 FIXED
      totalPrice: this.total,
      status: "pending",
      createdAt: new Date(),
      items: this.cartItems
    };

    console.log("ORDER DATA:", orderData);

    try {
      await addDoc(collection(db, 'orders'), orderData);

      alert("Order Placed Successfully ✅");

      // 🔥 CLEAR CART
      this.cartItems = [];
      this.cart['cartItems'] = [];
      this.cart['cartSubject'].next([]);

      this.selectedUserId = '';

    } catch (error) {
      console.error("Order Error:", error);
    }

  }

}