import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import {
  collection,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  setDoc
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
    role: 'customer'
  };

  editId: string | null = null;

  editUser: any = {
    name: '',
    email: '',
    role: 'customer'
  };

  constructor(private cdr: ChangeDetectorRef, private zone: NgZone) {}

  ngOnInit() {

    onSnapshot(collection(db, 'users'), (snapshot) => {

      this.zone.run(() => {

        this.users = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        this.cdr.detectChanges();

      });

    });

  }

  // ➕ ADD USER (ONLY FIRESTORE)
  async addUser() {

    if (!this.newUser.name || !this.newUser.email) return;

    const id = crypto.randomUUID(); // 🔥 UID simulate

    await setDoc(doc(db, 'users', id), {
      name: this.newUser.name,
      email: this.newUser.email,
      role: this.newUser.role || 'customer',
      createdAt: new Date()
    });

    this.newUser = {
      name: '',
      email: '',
      role: 'customer'
    };
  }

  // ❌ DELETE USER
  async deleteUser(id: string) {
    await deleteDoc(doc(db, 'users', id));
  }

  // ✏️ EDIT
  startEdit(user: any) {
    this.editId = user.id;

    this.editUser = {
      name: user.name,
      email: user.email,
      role: user.role || 'customer'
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