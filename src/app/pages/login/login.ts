import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';

// 🔥 Firestore imports
import { setDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class LoginComponent {

  email: string = '';
  password: string = '';

  constructor(private auth: AuthService, private router: Router) {}

  // 🔐 LOGIN
  async login() {
    try {
      const email = this.email.trim();

      await this.auth.login(email, this.password);

      alert("Login Successful ✅");

      // 👉 login પછી dashboard
      this.router.navigate(['/dashboard']);

    } catch (err: any) {
      console.log(err);
      alert(err.message);
    }
  }

  // 🆕 REGISTER + AUTO FIRESTORE SAVE
  async register() {
    try {
      const email = this.email.trim();

      // 🔐 STEP 1: Firebase Auth માં register
      await this.auth.register(email, this.password);

      // 🔥 STEP 2: Firestore માં auto save
      await setDoc(doc(db, 'users', email), {
        name: email.split('@')[0], // email માંથી name
        email: email,
        role: 'user', // default role
        createdAt: new Date()
      });

      alert("Registered Successfully ✅");

    } catch (err: any) {
      console.log(err);
      alert(err.message);
    }
  }

}