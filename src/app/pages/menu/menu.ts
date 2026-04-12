import { Component, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.html',
  styleUrls: ['./menu.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class Menu implements OnInit {

  menu: any[] = [];

  constructor(private zone: NgZone, private cart: CartService) {}

  ngOnInit() {
    this.getMenu();
  }

  getMenu() {
    onSnapshot(collection(db, 'menu'), (snapshot) => {
      this.zone.run(() => {

        this.menu = snapshot.docs.map(doc => {

          const data: any = doc.data();

          return {
            id: doc.id,

            // 🔥 FIX: all possible key variations
            name:
              data?.name?.trim?.() ||
              data?.["name "]?.trim?.() ||
              data?.Name ||
              "No Name",

            category:
              data?.category ||
              data?.Category ||
              "No Category",

            price: data?.price || 0,

            imageUrl: data?.imageUrl || "",

            availability:
              data?.availability ?? false
          };
        });

        console.log("🔥 MENU FINAL:", this.menu);
      });
    });
  }

  addToCart(item: any) {
    this.cart.addToCart(item);
  }
}