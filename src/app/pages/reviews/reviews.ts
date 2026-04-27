import { Component, OnInit, OnDestroy, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { collection, onSnapshot, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reviews.html',
  styleUrls: ['./reviews.css']
})
export class Reviews implements OnInit, OnDestroy {

  reviews: any[] = [];
  avgRating = 0;
  loading = true;

  private unsubscribeReviews: any;

  constructor(
    private zone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {

    this.loading = true;

    try {
      const snap = await getDocs(collection(db, 'reviews'));

      this.zone.run(() => {

        this.reviews = snap.docs.map(d => {
          const data: any = d.data();

          return {
            id: d.id,
            userName: data.userName || 'Anonymous',
            rating: Number(data.rating || 0),
            comment: data.comment || '',
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate()
              : new Date()
          };
        });

        this.sortReviews();
        this.calculateAverage();

        this.loading = false;
        this.cdr.detectChanges();
      });

    } catch (error) {
      console.log('Initial load error:', error);
      this.loading = false;
    }

    this.listenRealtime();
  }

  listenRealtime() {

    this.unsubscribeReviews = onSnapshot(
      collection(db, 'reviews'),
      (snapshot) => {

        this.zone.run(() => {

          this.reviews = snapshot.docs.map(d => {
            const data: any = d.data();

            return {
              id: d.id,
              userName: data.userName || 'Anonymous',
              rating: Number(data.rating || 0),
              comment: data.comment || '',
              createdAt: data.createdAt?.toDate
                ? data.createdAt.toDate()
                : new Date()
            };
          });

          this.sortReviews();
          this.calculateAverage();
          this.cdr.detectChanges();

        });

      },
      (error) => {
        console.log('Realtime error:', error);
      }
    );
  }

  // 🔥 NEW → latest first
  sortReviews() {
    this.reviews.sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  calculateAverage() {

    if (!this.reviews.length) {
      this.avgRating = 0;
      return;
    }

    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.avgRating = +(total / this.reviews.length).toFixed(1);
  }

  // ⭐ helper for stars array
  getStars(rating: number) {
    return Array(5).fill(0).map((_, i) => i < rating);
  }

  async deleteReview(id: string) {
    try {
      await deleteDoc(doc(db, 'reviews', id));
    } catch (error) {
      console.log('Delete error:', error);
    }
  }

  ngOnDestroy() {
    if (this.unsubscribeReviews) {
      this.unsubscribeReviews();
    }
  }
}