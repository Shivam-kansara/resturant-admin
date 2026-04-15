import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl :  './dashboard.css'
})
export class Dashboard implements OnInit {

  users: any[] = [];
  orders: any[] = [];
  products: any[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  ngOnInit() {

    // 🔥 USERS
    onSnapshot(collection(db, 'users'), (snapshot) => {
      this.zone.run(() => {
        this.users = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        this.cdr.detectChanges();
        this.renderCharts();
      });
    });

    // 🔥 ORDERS
    onSnapshot(collection(db, 'orders'), (snapshot) => {
      this.zone.run(() => {
        this.orders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        this.cdr.detectChanges();
        this.renderCharts();
      });
    });

    // 🔥 MENU
    onSnapshot(collection(db, 'menu'), (snapshot) => {
      this.zone.run(() => {
        this.products = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        this.cdr.detectChanges();
      });
    });
  }

  // 🚀 CHART RENDER FUNCTION
  renderCharts() {

    const totalOrders = this.orders.length;
    const pending = this.orders.filter(o => o.status === 'pending').length;
    const completed = this.orders.filter(o => o.status === 'completed').length;
    const users = this.users.length;

    const revenue = this.orders.reduce(
      (sum, o) => sum + (o.totalPrice || 0),
      0
    );

    // ❌ destroy old charts (IMPORTANT)
    Chart.getChart("ordersChart")?.destroy();
    Chart.getChart("usersOrdersChart")?.destroy();
    Chart.getChart("revenueChart")?.destroy();
    Chart.getChart("statusChart")?.destroy();

    // 🎯 SAFE animation (NO TS ERROR)
    const animationOptions = {
      duration: 1200
    };

    // 📊 1. Total Orders Chart
    new Chart("ordersChart", {
      type: 'bar',
      data: {
        labels: ['Total Orders'],
        datasets: [{
          label: 'Orders',
          data: [totalOrders],
          backgroundColor: '#4e73df'
        }]
      },
      options: {
        animation: animationOptions
      }
    });

    // 📊 2. Users vs Orders
    new Chart("usersOrdersChart", {
      type: 'bar',
      data: {
        labels: ['Users', 'Orders'],
        datasets: [{
          label: 'Count',
          data: [users, totalOrders],
          backgroundColor: ['#6f42c1', '#4e73df']
        }]
      },
      options: {
        animation: animationOptions
      }
    });

    // 📊 3. Revenue Chart
    new Chart("revenueChart", {
      type: 'bar',
      data: {
        labels: ['Revenue'],
        datasets: [{
          label: '₹',
          data: [revenue],
          backgroundColor: '#1cc88a'
        }]
      },
      options: {
        animation: animationOptions
      }
    });

    // 📊 4. Pending vs Completed (Pie)
    new Chart("statusChart", {
      type: 'pie',
      data: {
        labels: ['Pending', 'Completed'],
        datasets: [{
          data: [pending, completed],
          backgroundColor: ['#f6c23e', '#1cc88a']
        }]
      },
      options: {
        animation: animationOptions
      }
    });
  }

  // 📊 STATS GETTERS
  get totalUsers() {
    return this.users.length;
  }

  get totalOrders() {
    return this.orders.length;
  }

  get revenue() {
    return this.orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  }

  get pendingOrders() {
    return this.orders.filter(o => o.status === 'pending').length;
  }

  get completedOrders() {
    return this.orders.filter(o => o.status === 'completed').length;
  }
}