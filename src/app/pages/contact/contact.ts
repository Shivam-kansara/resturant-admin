import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../firebase';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contact.html',
  styleUrls: ['./contact.css']
})
export class ContactComponent implements OnInit {

  reviews: any[] = [];
  avgRating = 0;

  newReview = {
    userName: '',
    comment: '',
    rating: 5
  };

  loading: boolean = true;

  constructor(
    private zone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    onSnapshot(collection(db, 'reviews'), (snapshot) => {
      this.zone.run(() => {

        this.reviews = snapshot.docs.map(doc => {
          const data: any = doc.data();

          return {
            id: doc.id,
            userName: data?.userName || 'Anonymous',
            comment: data?.comment || '',
            rating: data?.rating || 0,
            createdAt: data?.createdAt
          };
        });

        // 🔥 SORT (LATEST FIRST)
        this.reviews.sort((a, b) => {
          const t1 = a.createdAt?.seconds || 0;
          const t2 = b.createdAt?.seconds || 0;
          return t2 - t1;
        });

        this.calculateAverage();

        this.loading = false;
        this.cdr.detectChanges();
      });
    });

  }

  // ⭐ AVERAGE RATING
  calculateAverage() {

    if (!this.reviews.length) {
      this.avgRating = 0;
      return;
    }

    const total = this.reviews.reduce((sum, r) => {
      return sum + Number(r.rating || 0);
    }, 0);

    this.avgRating = +(total / this.reviews.length).toFixed(1);
  }

  // ⭐ ADD REVIEW
  async addReview() {

    if (!this.newReview.userName.trim() || !this.newReview.comment.trim()) {
      alert('⚠️ Please fill all fields');
      return;
    }

    try {

      await addDoc(collection(db, 'reviews'), {
        userName: this.newReview.userName,
        comment: this.newReview.comment,
        rating: this.newReview.rating,
        createdAt: serverTimestamp(),
        userEmail: auth.currentUser?.email || ''
      });

      // 🔄 RESET FORM
      this.newReview = {
        userName: '',
        comment: '',
        rating: 5
      };

      alert('✅ Review added successfully');

    } catch (error) {
      console.log(error);
      alert('❌ Error adding review');
    }

  }

}