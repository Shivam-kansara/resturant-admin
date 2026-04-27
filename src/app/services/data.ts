  import { Injectable } from '@angular/core';

  @Injectable({
    providedIn: 'root',
  })
  export class Data {
    getUsers() {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      name: 'User ' + (i + 1),
      email: 'user' + (i + 1) + '@gmail.com'
    }));
  }

  getProducts() {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      name: 'Food Item ' + (i + 1),
      price: (i + 1) * 10
    }));
  }


  getOrders() {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      user: 'User ' + (i + 1),
      total: (i + 1) * 100,
      status: i % 2 === 0 ? 'Completed' : 'Pending'
    }));
  }


  getDashboardStats() {
    return {
      users: this.getUsers().length,
      orders: this.getOrders().length,
      revenue: this.getOrders().reduce((sum, o) => sum + o.total, 0),
      products: this.getProducts().length
    };
  }

  }


 