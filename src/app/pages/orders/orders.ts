import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  query,
  where,
  getDoc
} from 'firebase/firestore';

import { db, auth } from '../../firebase';
import { Orders } from '../../models/orders.model';

// 🔥 PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.html',
  styleUrls: ['./orders.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class OrdersComponent implements OnInit {

  orders: Orders[] = [];
  filteredOrders: Orders[] = [];

  searchText: string = '';
  selectedStatus: string = 'all';
  sortType: string = '';

  currentUserRole: string = '';

  constructor(
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  async ngOnInit(): Promise<void> {

    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    const userData: any = userDoc.data();
    this.currentUserRole = userData?.role || '';

    const orderQuery = this.currentUserRole === 'admin'
      ? collection(db, 'orders')
      : query(
          collection(db, 'orders'),
          where('userEmail', '==', currentUser.email)
        );

    onSnapshot(orderQuery, (snapshot) => {
      this.zone.run(() => {

        this.orders = snapshot.docs.map(docSnap => {
          const data: any = docSnap.data();

          return {
            ...data,
            id: docSnap.id,
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate()
              : new Date()
          };
        }) as Orders[];

        this.filterOrders();
        this.cdr.detectChanges();
      });
    });
  }

  // =========================
  // 🔍 SEARCH + FILTER
  // =========================
  filterOrders() {

    let data = [...this.orders];

    const text = this.searchText.toLowerCase().trim();

    if (text) {
      data = data.filter((o: any) =>
        o.userEmail?.toLowerCase().includes(text) ||
        o.userName?.toLowerCase().includes(text) ||
        o.id?.toLowerCase().includes(text) ||
        o.status?.toLowerCase().includes(text)
      );
    }

    if (this.selectedStatus !== 'all') {
      data = data.filter(o => o.status === this.selectedStatus);
    }

    this.filteredOrders = data;

    this.applySort();
  }

  // =========================
  // 🔄 SORT
  // =========================
  applySort() {

    if (this.sortType === 'latest') {
      this.filteredOrders.sort((a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    if (this.sortType === 'oldest') {
      this.filteredOrders.sort((a: any, b: any) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }

    if (this.sortType === 'high') {
      this.filteredOrders.sort((a: any, b: any) =>
        b.totalPrice - a.totalPrice
      );
    }

    if (this.sortType === 'low') {
      this.filteredOrders.sort((a: any, b: any) =>
        a.totalPrice - b.totalPrice
      );
    }
  }

  // =========================
  // ⏱ TIME LOGIC
  // =========================
  getOrderMinutes(order: any): number {
    const orderTime = new Date(order.createdAt).getTime();
    const now = new Date().getTime();
    return (now - orderTime) / (1000 * 60);
  }

  canCancel(order: any): boolean {
    return order.status === 'pending' && this.getOrderMinutes(order) <= 5;
  }

  isCancelExpired(order: any): boolean {
    return order.status === 'pending' && this.getOrderMinutes(order) > 5;
  }

  // =========================
  // 🔄 ADMIN UPDATE
  // =========================
  async updateStatus(order: Orders, event: any) {

    if (order.status === 'cancelled') {
      alert("❌ Cannot update cancelled order");
      return;
    }

    if (order.status === 'completed') return;

    const newStatus = event.target.value;

    await updateDoc(doc(db, 'orders', order.id), {
      status: newStatus
    });

    order.status = newStatus;
  }

  // =========================
  // ❌ CANCEL ORDER
  // =========================
  async cancelOrder(order: any) {

    if (!this.canCancel(order)) {
      alert("❌ Cancel time expired");
      return;
    }

    await updateDoc(doc(db, 'orders', order.id), {
      status: 'cancelled',
      cancelledBy: 'customer',
      cancelReason: 'Changed mind'
    });

    order.status = 'cancelled';
  }

  // =========================
  // 📄 PREMIUM INVOICE (FIXED)
  // =========================
  downloadInvoice(order: any) {

    // 🔒 IMPORTANT SECURITY CHECK
    if (order.status !== 'completed') {
      alert("⛔ Invoice is available only after order is completed");
      return;
    }

    if (order.status === 'cancelled') {
      alert("❌ Invoice not available");
      return;
    }

    const pdf = new jsPDF();
    const img = new Image();
    img.src = 'assets/my_logo.png';

    img.onload = () => {

      pdf.setFillColor(25, 25, 25);
      pdf.rect(0, 0, 210, 35, 'F');

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(18);
      pdf.text("SURAT CAFE", 14, 18);

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text("Premium Food Invoice", 14, 26);

      pdf.addImage(img, 'PNG', 160, 5, 35, 25);

      pdf.setTextColor(0, 0, 0);

      const date = new Date(order.createdAt).toLocaleString('en-IN');

      pdf.setDrawColor(180);
      pdf.roundedRect(14, 45, 182, 40, 4, 4);

      pdf.setFontSize(11);
      pdf.text(`Order ID: ${order.id}`, 18, 55);
      pdf.text(`Customer: ${order.userName}`, 18, 65);
      pdf.text(`Email: ${order.userEmail}`, 18, 75);
      pdf.text(`Date: ${date}`, 18, 85);

      const rows = order.items.map((i: any) => [
        i.name,
        i.qty,
        `Rs. ${i.price}`,
        `Rs. ${i.price * i.qty}`
      ]);

      autoTable(pdf, {
        startY: 95,
        head: [['Item', 'Qty', 'Price', 'Total']],
        body: rows,
        theme: 'grid'
      });

      const finalY = (pdf as any).lastAutoTable.finalY + 10;

      pdf.setFont("helvetica", "bold");
      pdf.text(`Total: Rs. ${order.totalPrice}`, 14, finalY);

      pdf.save(`Invoice_${order.id}.pdf`);
    };
  }
}