import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private cartItems: any[] = [];

  private cartSubject = new BehaviorSubject<any[]>([]);
  cart$ = this.cartSubject.asObservable();

  addToCart(item: any) {

    console.log("🟡 ADD TO CART CALLED:", item);
    

    const existing = this.cartItems.find(i => i.id === item.id);

    if (existing) {
      existing.qty += 1;
    } else {
      this.cartItems.push({
        ...item,
        qty: 1
      });
    }

    console.log("🟢 CART AFTER ADD:", this.cartItems);

    this.cartSubject.next([...this.cartItems]); // 🔥 IMPORTANT
  }

  removeItem(id: string) {
    this.cartItems = this.cartItems.filter(i => i.id !== id);
    this.cartSubject.next([...this.cartItems]);
  }

  increaseQty(id: string) {
    const item = this.cartItems.find(i => i.id === id);
    if (item) item.qty++;
    this.cartSubject.next([...this.cartItems]);
  }

  decreaseQty(id: string) {
    const item = this.cartItems.find(i => i.id === id);

    if (item) {
      item.qty--;

      if (item.qty <= 0) {
        this.removeItem(id);
        return;
      }
    }

    this.cartSubject.next([...this.cartItems]);
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, item) => {
      return sum + (item.price * item.qty);
    }, 0);
  }
}