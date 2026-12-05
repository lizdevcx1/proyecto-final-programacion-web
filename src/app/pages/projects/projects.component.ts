import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProyectosService } from 'app/services/proyectos/proyectos.service';
import { ModalCreateProjectComponent } from 'app/pages/modal-create-project/modal-create-project.component';
import { MatDialog } from '@angular/material/dialog';
import { ModalEditProjectComponent } from 'app/pages/modal-edit-project/modal-edit-project.component';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '@core';

@Component({
    selector: 'app-projects',
    imports: [
    CommonModule,
    BreadcrumbComponent,
    MatFormFieldModule,
    MatOptionModule,
    MatInputModule,
    MatTooltipModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatIconModule,
    MatPaginatorModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule
],
    templateUrl: './projects.component.html',
    styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnInit {

  displayedColumns: string[] = [
    'nombre',
    'descripcion',
    'fecha_creacion',
    'total_usuarios',
    'administrador',
    'action'
  ];

  breadscrums = [
    {
      title: '',
      items: [],
      active: 'Datos básicos',
    },
  ];

  // table
  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  // search
  projectFormSearchFilter!: FormGroup;
  projectsList: any[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private readonly _formBuilder: FormBuilder,
    private readonly projectService: ProyectosService,
    private readonly dialogModel: MatDialog,
    private readonly _snackBar: MatSnackBar,
    private readonly router: Router,
    private readonly _authService: AuthService,
    private readonly _cdr: ChangeDetectorRef
  ) { }

  // mismo metodo que ya usan el sidebar y el detalle de proyecto
  get esAdmin(): boolean {
    return this._authService.isAdminLogged();
  }

  ngOnInit(): void {
    this.breadscrums[0].title = this.esAdmin ? 'Gestión de proyectos' : 'Mis proyectos';
    this.createProjectFormSearchFilter();
    this.getAllProjects();
    this.handleProjectFilterChange();
  }

  private createProjectFormSearchFilter() {
    this.projectFormSearchFilter = this._formBuilder.group({
      name: ['']
    });
  }

  private handleProjectFilterChange() {
    this.projectFormSearchFilter.controls['name'].valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe((value: any) => {
      this.getAllProjects({ name: value });
    });
  }

  getAllProjects(filters?: any): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.projectService.getAllProjects(filters).subscribe({
      next: (response: any) => {
        this.projectsList = response;
        this.dataSource.data = response;
        this.dataSource.paginator = this.paginator;
        this.isLoading = false;
        // fuerza el repintado por si la respuesta http no dispara la deteccion de cambios por si sola
        this._cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'No se pudo cargar la lista de proyectos. Intenta nuevamente.';
        this._cdr.detectChanges();
      }
    });
  }

  openModalCreateProject(): void {
    const dialogRef = this.dialogModel.open(ModalCreateProjectComponent, {
      minWidth: '300px',
      maxWidth: '1000px',
      width: '840px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllProjects();
      }
    })
  }

  openModalUpdateProject(projectInformation: any): void {
    const dialogRef = this.dialogModel.open(ModalEditProjectComponent, {
      minWidth: '300px',
      maxWidth: '1000px',
      width: '840px',
      disableClose: true,
      data: { project: projectInformation }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllProjects();
      }
    });
  }

  goToProjectDetail(projectId: number): void {
    this.router.navigate(['/page/projects', projectId]);
  }

  deleteProject(projectId: number): void {
    this.projectService.deleteProject(projectId).subscribe({
      next: (response) => {
        this._snackBar.open(response.message, 'Cerrar', { duration: 5000 });
        this.getAllProjects();
      },
      error: (error) => {
        const errorMessage = error.error?.message || 'Error al eliminar el proyecto';
        this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
      }
    });
  }

}
