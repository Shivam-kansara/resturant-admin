import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart';

import { collection, onSnapshot, addDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.html',
  styleUrls: ['./menu.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule]
})
export class Menu implements OnInit {

  menu: any[] = [];
  filteredMenu: any[] = [];

  searchText: string = '';
  selectedCategory: string = 'all';   // 🔥 NEW (future filter)
  loading: boolean = true;

  showCartButton = false;
  cartCount = 0;

  rating = 0;
  comment = '';
  selectedItem: any = null;
  showReviewForm = false;

  constructor(
    private zone: NgZone,
    private cart: CartService,
    private cdr: ChangeDetectorRef,
    private notification: NotificationService
  ) {}

  ngOnInit() {
    this.loadMenu();

    this.cart.cart$.subscribe((items: any[]) => {
      this.cartCount = items.length;
      this.showCartButton = items.length > 0;
    });
  }

  // =========================
  // 🍽️ LOAD MENU
  // =========================
  loadMenu() {

    this.loading = true;

    onSnapshot(collection(db, 'menu'), (snapshot) => {

      this.zone.run(() => {

        this.menu = snapshot.docs.map(doc => {
          const data: any = doc.data();

          return {
            id: doc.id,
            name: data?.name || '',
            category: data?.category || '',
            price: data?.price || 0,
            imageUrl: data?.imageUrl || '',
            description: data?.description || 'Delicious food item',
            availability: data?.availability ?? false
          };
        });

        this.applyFilter();
        this.loading = false;

        this.cdr.detectChanges();
      });

    });
  }

  // =========================
  // 🔍 SEARCH + CATEGORY FILTER
  // =========================
  applyFilter() {

    let data = [...this.menu];

    const text = (this.searchText || '').toLowerCase().trim();

    // 🔍 SEARCH
    if (text) {
      data = data.filter((item: any) => {

        const name = (item?.name || '').toLowerCase();
        const category = (item?.category || '').toLowerCase();

        return name.includes(text) || category.includes(text);
      });
    }

    // 🔥 CATEGORY FILTER (future ready)
    if (this.selectedCategory !== 'all') {
      data = data.filter(item => item.category === this.selectedCategory);
    }

    this.filteredMenu = data;
  }

  // =========================
  // 🛒 CART
  // =========================
  addToCart(item: any) {
    this.cart.addToCart(item);
  }

  // =========================
  // ⭐ REVIEW
  // =========================
  selectItem(item: any) {
    this.selectedItem = item;
    this.showReviewForm = true;
  }

  setRating(value: number) {
    this.rating = value;
  }

  // =========================
  // ⭐ SUBMIT REVIEW
  // =========================
  async submitReview() {

    if (!this.rating || !this.comment) {
      alert("Please give rating and comment");
      return;
    }

    const user = auth.currentUser;

    await addDoc(collection(db, 'reviews'), {
      userEmail: user?.email || '',
      itemId: this.selectedItem.id,
      itemName: this.selectedItem.name,
      rating: this.rating,
      comment: this.comment,
      createdAt: new Date()
    });

    await this.notification.addNotification(
      `⭐ New review on ${this.selectedItem.name}`,
      'review',
      'admin'
    );

    alert("Review Submitted ✔️");

    // 🔄 RESET FORM
    this.rating = 0;
    this.comment = '';
    this.selectedItem = null;
    this.showReviewForm = false;
  }
}