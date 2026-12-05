import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from '@core';
import { ProyectosService } from 'app/services/proyectos/proyectos.service';
import { AsignarUsuariosComponent } from 'app/pages/asignar-usuarios/asignar-usuarios.component';
import { ConfirmDialogComponent } from 'app/pages/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-project-detail',
  imports: [
    CommonModule,
    BreadcrumbComponent,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent implements OnInit {

  breadscrums = [
    {
      title: 'Detalle del proyecto',
      items: [],
      active: 'Datos básicos',
    },
  ];

  displayedColumns: string[] = ['nombre', 'email', 'action'];

  project: any = null;
  isLoading = false;
  errorMessage = '';

  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly projectService: ProyectosService,
    private readonly dialogModel: MatDialog,
    private readonly _snackBar: MatSnackBar,
    private readonly _authService: AuthService,
    private readonly _cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.getProjectDetail();
  }

  get esAdmin(): boolean {
    return this._authService.isAdminLogged();
  }

  private get projectId(): number {
    return Number(this.route.snapshot.params['id']);
  }

  getProjectDetail(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.projectService.getProjectById(this.projectId).subscribe({
      next: (response: any) => {
        this.project = response;
        this.dataSource.data = response.usuarios || [];
        this.dataSource.paginator = this.paginator;
        this.isLoading = false;
        // fuerza el repintado: la respuesta http no dispara la deteccion de cambios por si sola en esta vista
        this._cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'No se pudo cargar el detalle del proyecto.';
        this._cdr.detectChanges();
      }
    });
  }

  openModalAssignUser(): void {
    const dialogRef = this.dialogModel.open(AsignarUsuariosComponent, {
      minWidth: '300px',
      maxWidth: '1000px',
      width: '840px',
      disableClose: true,
      data: { proyectoId: this.projectId, usuariosAsignados: this.project?.usuarios || [] }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getProjectDetail();
      }
    });
  }

  quitarUsuario(usuarioId: number): void {
    const dialogRef = this.dialogModel.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Quitar usuario',
        message: '¿Seguro que deseas quitar a este usuario del proyecto?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.confirmarQuitarUsuario(usuarioId);
      }
    });
  }

  private confirmarQuitarUsuario(usuarioId: number): void {
    this.projectService.removeUserFromProject({ proyecto_id: this.projectId, usuario_id: usuarioId }).subscribe({
      next: (response) => {
        this._snackBar.open(response.message, 'Cerrar', { duration: 5000 });
        this.getProjectDetail();
      },
      error: (error) => {
        const errorMessage = error.error?.message || 'Error al quitar el usuario del proyecto';
        this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
        this._cdr.detectChanges();
      }
    });
  }

  volverALaLista(): void {
    this.router.navigate(['/page/projects']);
  }

}
