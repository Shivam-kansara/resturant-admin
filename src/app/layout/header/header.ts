import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { NotificationService } from '../../services/notification';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../firebase';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';

import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit, OnDestroy {

  isLoggedIn = false;
  currentUserRole: string = '';

  notifications: any[] = [];
  showDropdown: boolean = false;

  // 🔥 TOAST
  latestNotification: any = null;
  showToast: boolean = false;

  private notifSub!: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private notification: NotificationService
  ) {}

  ngOnInit() {

    onAuthStateChanged(auth, async (user) => {

      this.isLoggedIn = !!user;

      if (user?.uid) {

        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const userData: any = userDoc.data();

        this.currentUserRole = userData?.role || '';

        // 🔄 SUBSCRIBE NOTIFICATIONS
        this.notifSub = this.notification.notifications$.subscribe((data: any[]) => {

          const filtered = data.filter(n => n.userEmail === user.email);

          // 🔥 NEW NOTIFICATION TOAST
          if (filtered.length > this.notifications.length) {
            this.latestNotification = filtered[0];
            this.showToast = true;

            setTimeout(() => {
              this.showToast = false;
            }, 3000);
          }

          this.notifications = filtered;

        });

      } else {
        this.notifications = [];
      }

    });

  }

  // 🔴 UNREAD COUNT
  get unreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  // 🔽 TOGGLE DROPDOWN
  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  // 🖱️ CLICK OUTSIDE → CLOSE DROPDOWN
  @HostListener('document:click', ['$event'])
  clickOutside(event: any) {
    if (!event.target.closest('.notification-wrapper')) {
      this.showDropdown = false;
    }
  }

  // ✅ MARK SINGLE
  markRead(n: any) {
    if (!n.read) {
      this.notification.markAsRead(n.id);
    }
  }

  // ✅ MARK ALL
  markAll() {
    this.notification.markAllAsRead(this.notifications);
  }

  // 🌙 DARK MODE
  toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
  }

  // 🚪 LOGOUT
  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  // 🧹 CLEANUP
  ngOnDestroy(): void {
    if (this.notifSub) {
      this.notifSub.unsubscribe();
    }
  }
}

