import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { 
  collection, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc,
  getDocs,
  query,
  where,
  setDoc   // 🔥 NEW
} from 'firebase/firestore';

import { db } from '../../firebase';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-users',
  templateUrl: './users.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class Users implements OnInit {

  users: any[] = [];

  newUser: any = {
    name: '',
    email: '',
    role: 'user'
  };

  editId: string | null = null;

  editUser: any = {
    name: '',
    email: '',
    role: 'user'
  };

  constructor(private cdr: ChangeDetectorRef, private zone: NgZone) {}

  ngOnInit() {

    onSnapshot(collection(db, 'users'), (snapshot) => {

      this.zone.run(() => {

        this.users = snapshot.docs.map(doc => ({
          id: doc.id,   // 🔥 હવે id = email હશે
          ...doc.data()
        }));

        this.cdr.detectChanges();

      });

    });

  }

  // ➕ ADD USER (🔥 UPDATED)
  async addUser() {

    if (!this.newUser.name || !this.newUser.email) return;

    const email = this.newUser.email.trim();

    // 🔥 setDoc use (ID = email)
    await setDoc(doc(db, 'users', email), {
      name: this.newUser.name,
      email: email,
      role: this.newUser.role || 'user',
      createdAt: new Date()
    });

    this.newUser = {
      name: '',
      email: '',
      role: 'user'
    };

  }

  // ❌ DELETE USER + ORDERS 🔥
  async deleteUser(id: string) {

    // 🔥 1. delete user (id = email)
    await deleteDoc(doc(db, 'users', id));

    // 🔥 2. delete orders
    const q = query(collection(db, 'orders'), where('userId', '==', id));

    const snapshot = await getDocs(q);

    snapshot.forEach(async (orderDoc) => {
      await deleteDoc(doc(db, 'orders', orderDoc.id));
    });

  }

  // ✏️ EDIT START
  startEdit(user: any) {

    this.editId = user.id;

    this.editUser = {
      name: user.name,
      email: user.email,
      role: user.role || 'user'
    };

  }

  // ✏️ UPDATE
  async updateUser() {

    if (!this.editId) return;

    await updateDoc(doc(db, 'users', this.editId), {
      name: this.editUser.name,
      email: this.editUser.email,
      role: this.editUser.role
    });

    this.editId = null;

  }

  cancelEdit() {
    this.editId = null;
  }

}