import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  constructor(private router: Router) {}

  toggleDarkMode() {
    console.log("clicked");
    document.body.classList.toggle('dark-mode');
  }

  // 🔥 ADMIN NAVIGATION
  goAdmin() {
    console.log("Admin clicked"); // debug
    this.router.navigate(['/users']);
  }

}