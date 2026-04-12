import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.html',
  imports: [CommonModule]
})
export class Orders implements OnInit {

  orders: any[] = [];
  users: any[] = []; // 🔥 users store કરવા

  constructor(private cdr: ChangeDetectorRef, private zone: NgZone) {}

  ngOnInit() {

    // 🔥 USERS FETCH
    onSnapshot(collection(db, 'users'), (snapshot) => {
      this.zone.run(() => {
        this.users = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        this.cdr.detectChanges();
      });
    });

    // 🔥 ORDERS FETCH
    onSnapshot(collection(db, 'orders'), (snapshot) => {
      this.zone.run(() => {
        this.orders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        this.cdr.detectChanges();
      });
    });
  }

  // 🔥 USER NAME GET FUNCTION
  getUserName(userId: string) {
    const user = this.users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  }

  // 📦 STATUS CHANGE
  async toggleStatus(order: any) {
    const newStatus = order.status === 'pending' ? 'completed' : 'pending';

    await updateDoc(doc(db, 'orders', order.id), {
      status: newStatus
    });
  }
}