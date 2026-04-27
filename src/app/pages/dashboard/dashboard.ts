import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { collection, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { Chart, ChartOptions } from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  users: any[] = [];
  orders: any[] = [];

  currentUserRole: string = '';
  currentUserEmail: string = '';

  constructor(
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  async ngOnInit() {

    const user = auth.currentUser;
    if (!user) return;

    this.currentUserEmail = user.email!;

    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData: any = userDoc.data();
    this.currentUserRole = userData?.role || 'customer';

    // USERS
    onSnapshot(collection(db, 'users'), (snapshot) => {
      this.zone.run(() => {

        this.users = this.currentUserRole === 'admin'
          ? snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          : snapshot.docs
              .map(doc => ({ id: doc.id, ...doc.data() }))
              .filter((u: any) => u.email === this.currentUserEmail);

        this.safeRender();
      });
    });

    // ORDERS
    onSnapshot(collection(db, 'orders'), (snapshot) => {
      this.zone.run(() => {

        const allOrders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        this.orders = this.currentUserRole === 'admin'
          ? allOrders
          : allOrders.filter((o: any) => o.userEmail === this.currentUserEmail);

        this.safeRender();
      });
    });
  }

  // 🔥 DYNAMIC TITLE
  get dashboardTitle(): string {
    return this.currentUserRole === 'admin'
      ? '📊 Admin Analytics Dashboard'
      : '👤 My Orders Dashboard';
  }

  // 🔄 SAFE RENDER
  safeRender() {
    this.cdr.detectChanges();
    setTimeout(() => this.renderCharts(), 100);
  }

  // OPTIONS
  getOptions(textColor: string): ChartOptions<'bar'> {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1500,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: {
          labels: {
            color: textColor,
            font: {
              size: 13,
              weight: 'bold' as const
            }
          }
        }
      }
    };
  }

  renderCharts() {

    if (!this.orders.length && !this.users.length) return;

    const ordersCanvas = document.getElementById("ordersChart") as HTMLCanvasElement;
    const usersCanvas = document.getElementById("usersOrdersChart") as HTMLCanvasElement;
    const revenueCanvas = document.getElementById("revenueChart") as HTMLCanvasElement;
    const statusCanvas = document.getElementById("statusChart") as HTMLCanvasElement;

    if (!ordersCanvas || !usersCanvas || !revenueCanvas || !statusCanvas) return;

    const totalOrders = this.totalOrders;
    const users = this.totalUsers;
    const revenue = this.revenue;

    const pending = this.pendingOrders;
    const preparing = this.preparingOrders;
    const completed = this.completedOrders;
    const cancelled = this.orders.filter(o => o.status === 'cancelled').length;

    Chart.getChart(ordersCanvas)?.destroy();
    Chart.getChart(usersCanvas)?.destroy();
    Chart.getChart(revenueCanvas)?.destroy();
    Chart.getChart(statusCanvas)?.destroy();

    const options = this.getOptions('#333');

    new Chart(ordersCanvas, {
      type: 'bar',
      data: {
        labels: ['Orders'],
        datasets: [{
          data: [totalOrders],
          backgroundColor: '#4e73df',
          borderRadius: 12
        }]
      },
      options
    });

    new Chart(usersCanvas, {
      type: 'bar',
      data: {
        labels: ['Users', 'Orders'],
        datasets: [{
          data: [users, totalOrders],
          backgroundColor: ['#6f42c1', '#4e73df'],
          borderRadius: 12
        }]
      },
      options
    });

    new Chart(revenueCanvas, {
      type: 'bar',
      data: {
        labels: ['Revenue'],
        datasets: [{
          data: [revenue],
          backgroundColor: '#1cc88a',
          borderRadius: 12
        }]
      },
      options
    });

    new Chart(statusCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Pending', 'Preparing', 'Completed', 'Cancelled'],
        datasets: [{
          data: [pending, preparing, completed, cancelled],
          backgroundColor: ['#f6c23e','#36b9cc','#1cc88a','#e74a3b'],
          borderWidth: 0,
          hoverOffset: 25
        }]
      },
      options: {
        responsive: true,
        cutout: '70%',
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  get totalUsers() { return this.users.length; }
  get totalOrders() { return this.orders.filter(o => o.status !== 'cancelled').length; }
  get revenue() {
    return this.orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  }
  get pendingOrders() { return this.orders.filter(o => o.status === 'pending').length; }
  get preparingOrders() { return this.orders.filter(o => o.status === 'preparing').length; }
  get completedOrders() { return this.orders.filter(o => o.status === 'completed').length; }
}