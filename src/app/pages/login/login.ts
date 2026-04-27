import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';

import { setDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class LoginComponent {

  email: string = '';
  password: string = '';
  loading: boolean = false;

  constructor(private auth: AuthService, private router: Router) {}

  // 🔐 LOGIN
  async login() {

    if (!this.email || !this.password) {
      alert("Please fill all fields");
      return;
    }

    this.loading = true;

    try {
      const email = this.email.trim();

      const userCredential = await this.auth.login(email, this.password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(db, 'users', user.uid));

      let role = 'customer';

      if (userDoc.exists()) {
        const data: any = userDoc.data();
        role = data.role || 'customer';
      }

      localStorage.setItem('email', email);
      localStorage.setItem('role', role);
      localStorage.setItem('uid', user.uid);

      // 🔥 NAVIGATION
      if (role === 'admin') {
        this.router.navigateByUrl('/dashboard');
      } else {
        this.router.navigateByUrl('/menu');
      }

    } catch (err: any) {
      console.log(err);
      alert(err.message || "Login failed");
    }

    this.loading = false;
  }

  // 🆕 REGISTER
  async register() {

    if (!this.email || !this.password) {
      alert("Please fill all fields");
      return;
    }

    this.loading = true;

    try {
      const email = this.email.trim();

      const userCredential = await this.auth.register(email, this.password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        name: email.split('@')[0],
        email: email,
        role: 'customer',
        createdAt: new Date()
      });

      alert("Registered Successfully ✅");

    } catch (err: any) {
      console.log(err);
      alert(err.message || "Registration failed");
    }

    this.loading = false;
  }
}





