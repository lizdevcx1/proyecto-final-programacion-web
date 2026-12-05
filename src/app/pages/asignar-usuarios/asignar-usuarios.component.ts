import { ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogModule,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { UsersService } from 'app/services/users/users.service';
import { ProyectosService } from 'app/services/proyectos/proyectos.service';

@Component({
  selector: 'app-asignar-usuarios',
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle
  ],
  templateUrl: './asignar-usuarios.component.html',
  styleUrl: './asignar-usuarios.component.scss'
})
export class AsignarUsuariosComponent implements OnInit {

  displayedColumns: string[] = ['select', 'nombre', 'email'];

  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  // arreglo global de usuarios seleccionados
  seleccionados: any[] = [];

  isLoading = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private readonly _usersService: UsersService,
    private readonly _proyectosService: ProyectosService,
    private readonly dialogRef: MatDialogRef<AsignarUsuariosComponent>,
    private readonly _snackBar: MatSnackBar,
    private readonly _cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.getUsuariosDisponibles();
  }

  // trae todos los usuarios y quita los que ya estan asignados al proyecto
  getUsuariosDisponibles(): void {
    this.isLoading = true;
    const idsAsignados = (this.data?.usuariosAsignados || []).map((usuario: any) => usuario.id);

    this._usersService.getAllUsers().subscribe({
      next: (usuarios: any[]) => {
        this.dataSource.data = (usuarios || []).filter((usuario: any) => !idsAsignados.includes(usuario.id));
        this.dataSource.paginator = this.paginator;
        this.isLoading = false;
        // fuerza el repintado: la respuesta http no dispara la deteccion de cambios por si sola
        this._cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this._cdr.detectChanges();
      }
    });
  }

  isSelected(usuario: any): boolean {
    return this.seleccionados.some(seleccionado => seleccionado.id === usuario.id);
  }

  allSelected(): boolean {
    return this.dataSource.data.length > 0 && this.dataSource.data.every(usuario => this.isSelected(usuario));
  }

  toggleRow(usuario: any): void {
    if (this.isSelected(usuario)) {
      this.seleccionados = this.seleccionados.filter(seleccionado => seleccionado.id !== usuario.id);
    } else {
      this.seleccionados = [...this.seleccionados, usuario];
    }
  }

  toggleAll(): void {
    this.seleccionados = this.allSelected() ? [] : [...this.dataSource.data];
  }

  asignarUsuarios(): void {
    const proyectoId = this.data?.proyectoId;
    const usuarioIds = this.seleccionados.map(usuario => usuario.id);

    const peticiones = usuarioIds.map(usuario_id =>
      this._proyectosService.assignUserToProject({ proyecto_id: proyectoId, usuario_id })
    );

    forkJoin(peticiones).subscribe({
      next: () => {
        this._snackBar.open('Usuarios asignados con éxito', 'Cerrar', { duration: 5000 });
        this.dialogRef.close(true);
      },
      error: (error) => {
        const errorMessage = error.error?.message || 'Ocurrió un error al asignar los usuarios.';
        this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
      }
    });
  }

}
