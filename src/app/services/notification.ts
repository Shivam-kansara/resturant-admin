import { Injectable, NgZone } from '@angular/core';
import { collection, addDoc, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private notificationsSubject = new BehaviorSubject<any[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  private audio = new Audio('assets/notification.mp3'); // 🔊 SOUND

  constructor(private zone: NgZone) {

    onSnapshot(collection(db, 'notifications'), (snapshot) => {

      this.zone.run(() => {

        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // 🔊 PLAY SOUND WHEN NEW NOTIFICATION ARRIVES
        if (data.length > this.notificationsSubject.value.length) {
          this.audio.play().catch(() => {});
        }

        this.notificationsSubject.next(data);

      });

    });

  }

  // 🔔 ADD
  async addNotification(message: string, type: string, userEmail: string) {
    await addDoc(collection(db, 'notifications'), {
      message,
      type,
      userEmail,
      read: false,
      createdAt: new Date()
    });
  }

  // ✅ MARK SINGLE
  async markAsRead(id: string) {
    const ref = doc(db, 'notifications', id);
    await updateDoc(ref, { read: true });
  }

  // 🔥 MARK ALL
  async markAllAsRead(notifications: any[]) {
    for (let n of notifications) {
      if (!n.read) {
        await this.markAsRead(n.id);
      }
    }
  }

}