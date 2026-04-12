import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {

  users: any[] = [];
  orders: any[] = [];
  products: any[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  ngOnInit() {

    // 🔥 USERS
    onSnapshot(collection(db, 'users'), (snapshot) => {
      this.zone.run(() => {
        this.users = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        this.cdr.detectChanges();
      });
    });

    // 🔥 ORDERS
    onSnapshot(collection(db, 'orders'), (snapshot) => {
      this.zone.run(() => {
        this.orders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        this.cdr.detectChanges();
      });
    });

    // 🔥 MENU
    onSnapshot(collection(db, 'menu'), (snapshot) => {
      this.zone.run(() => {
        this.products = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        this.cdr.detectChanges();
      });
    });
  }

  // 📊 STATS
  get totalUsers() {
    return this.users.length;
  }

  get totalOrders() {
    return this.orders.length;
  }

  get totalProducts() {
    return this.products.length;
  }

  get revenue() {
    return this.orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  }

  get pendingOrders() {
    return this.orders.filter(o => o.status === 'pending').length;
  }

  get completedOrders() {
    return this.orders.filter(o => o.status === 'completed').length;
  }
}