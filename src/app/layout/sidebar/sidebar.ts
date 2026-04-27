import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { auth } from '../../firebase';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, Unsubscribe } from 'firebase/auth';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit, OnDestroy {

  currentUserRole: string = '';
  private authUnsub?: Unsubscribe;

  ngOnInit() {

    this.authUnsub = onAuthStateChanged(auth, async (user) => {

      if (!user) {
        this.currentUserRole = '';
        return;
      }

      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));

        this.currentUserRole = userSnap.exists()
          ? userSnap.data()['role']
          : '';

      } catch (err) {
        console.log('Sidebar role error:', err);
        this.currentUserRole = '';
      }

    });

  }

  ngOnDestroy() {
    if (this.authUnsub) {
      this.authUnsub();
    }
  }
}





