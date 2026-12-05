import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProyectosService } from 'app/services/proyectos/proyectos.service';
import { UsersService } from 'app/services/users/users.service';

@Component({
    selector: 'app-modal-edit-project',
    imports: [FormsModule, MatDialogModule, MatButtonModule, MatSelectModule, MatIconModule, MatFormFieldModule, MatInputModule, MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent, ReactiveFormsModule],
    templateUrl: './modal-edit-project.component.html',
    styleUrl: './modal-edit-project.component.scss'
})
export class ModalEditProjectComponent implements OnInit {

  formUpdateProject!: FormGroup;
  administratorsValues: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private readonly _formBuilder: FormBuilder,
    private readonly _snackBar: MatSnackBar,
    private readonly _proyectosService: ProyectosService,
    private readonly _usersService: UsersService,
    private readonly dialogRef: MatDialogRef<ModalEditProjectComponent>,
    private readonly _cdr: ChangeDetectorRef
  ) {
    this.updateFormProject();
  }

  ngOnInit() {
    this.getAllAdministrator();
    if (this.data?.project) {
      this.loadProjectData(this.data.project);
    }
  }

  updateFormProject() {
    this.formUpdateProject = this._formBuilder.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      administrador_id: ['', Validators.required]
    });
  }

  loadProjectData(project: any) {
    this.formUpdateProject.patchValue({
      nombre: project.nombre,
      descripcion: project.descripcion,
      administrador_id: project.administrador_id
    });
  }

  getAllAdministrator() {
    this._usersService.getAllAdministrator().subscribe({
      next: (res) => {
        this.administratorsValues = res;
        // fuerza el repintado: la respuesta http no dispara la deteccion de cambios por si sola
        this._cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this._cdr.detectChanges();
      }
    });
  }

  updateProject() {
    if (this.formUpdateProject.valid) {
      const projectData = {
        nombre: this.formUpdateProject.get('nombre')?.value,
        descripcion: this.formUpdateProject.get('descripcion')?.value,
        administrador_id: Number(this.formUpdateProject.get('administrador_id')?.value)
      };
      const projectId = this.data?.project?.id;

      this._proyectosService.updateProject(projectId, projectData).subscribe({
        next: () => {
          this._snackBar.open('Proyecto actualizado con éxito', 'Cerrar', { duration: 5000 });
          this.dialogRef.close(true);
        },
        error: (error) => {
          const errorMessage = error.error?.message || 'Ocurrió un error inesperado. Por favor, intenta nuevamente.';
          this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
        }
      });
    }
  }

}
