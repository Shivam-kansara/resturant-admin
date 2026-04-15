import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { collection, onSnapshot, doc, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

import { Orders } from '../../models/orders.model';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.html',
  standalone: true,
  imports: [CommonModule]
})
export class OrdersComponent implements OnInit {

  orders: Orders[] = [];

  // 🔥 userId -> userData map
  userMap: any = {};

  constructor(
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  ngOnInit(): void {

    // ==============================
    // ✅ STEP 1: LOAD USERS
    // ==============================
    getDocs(collection(db, 'users')).then((snapshot) => {

      snapshot.forEach((docSnap) => {
        this.userMap[docSnap.id] = docSnap.data();
      });

    });

    // ==============================
    // ✅ STEP 2: REALTIME ORDERS
    // ==============================
    onSnapshot(collection(db, 'orders'), (snapshot) => {

      this.zone.run(() => {

        this.orders = snapshot.docs.map((docSnap) => {

          const data = docSnap.data() as any;

          // 🔥 find user using userId
          const user = this.userMap[data.userId];

          return {
            ...data,
            id: docSnap.id,

            // ✅ USER FIX (NO MORE UNKNOWN)
            userName: user?.name || data.userName || 'Unknown',
            userEmail: user?.email || data.userEmail || '',

            // safety defaults
            status: data.status || 'pending',
            items: data.items || []
          };
        });

        this.cdr.detectChanges();
      });

    });

  }

  // ==============================
  // 📦 STATUS TOGGLE
  // ==============================
  async toggleStatus(order: Orders) {

    const newStatus =
      order.status === 'pending' ? 'completed' : 'pending';

    try {

      await updateDoc(doc(db, 'orders', order.id), {
        status: newStatus
      });

      // instant UI update
      order.status = newStatus;

    } catch (error) {
      console.error('Error updating order status:', error);
    }
  }
}