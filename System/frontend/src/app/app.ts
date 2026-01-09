import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GetUser } from "./get-user/get-user";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GetUser],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend');
}
