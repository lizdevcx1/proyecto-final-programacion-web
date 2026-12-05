import { Component } from '@angular/core';
import { AuthService } from '@core';


@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
  standalone: true,
  imports: [

  ],
})
export class MainComponent {

  roleName = '';

  constructor(private readonly _authService: AuthService) {
    // muestra el rol del usuario logueado (administrador o usuario)
    this.roleName = this._authService.getRoleInfoByToken()?.roleName || '';
  }

}
