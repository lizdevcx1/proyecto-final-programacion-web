import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogModule, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import Swal from 'sweetalert2';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProyectosService } from 'app/services/proyectos/proyectos.service';
import { UsersService } from 'app/services/users/users.service';

@Component({
    selector: 'app-modal-create-project',
    imports: [FormsModule, MatDialogModule, MatButtonModule, MatSelectModule, MatIconModule, MatFormFieldModule, MatInputModule, MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent, ReactiveFormsModule],
    templateUrl: './modal-create-project.component.html',
    styleUrl: './modal-create-project.component.scss'
})
export class ModalCreateProjectComponent implements OnInit {

  formCreateProject!: FormGroup;
  administratorsValues: any[] = [];

  constructor(
    private readonly _formBuilder: FormBuilder,
    private readonly _proyectosService: ProyectosService,
    private readonly _usersService: UsersService,
    private readonly dialogRef: MatDialogRef<ModalCreateProjectComponent>,
    private readonly _snackBar: MatSnackBar,
    private readonly _cdr: ChangeDetectorRef
  ) {
    this.createFormProject();
  }

  ngOnInit(): void {
    this.getAllAdministrator();
  }

  createFormProject() {
    this.formCreateProject = this._formBuilder.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      administrador_id: ['', Validators.required]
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

  onSubmit() {
    if (this.formCreateProject.invalid) {
      Swal.fire('Error', 'Por favor completa todos los campos', 'error');
      return;
    }

    const projectData = {
      nombre: this.formCreateProject.get('nombre')?.value,
      descripcion: this.formCreateProject.get('descripcion')?.value,
      administrador_id: Number(this.formCreateProject.get('administrador_id')?.value)
    };

    this._proyectosService.createProject(projectData).subscribe({
      next: () => {
        this._snackBar.open('Proyecto creado con éxito', 'Cerrar', { duration: 5000 });
        this.formCreateProject.reset();
        this.dialogRef.close(true);
      },
      error: (error) => {
        const errorMessage = error.error?.message || 'Ocurrió un error inesperado. Por favor, intenta nuevamente.';
        this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
      }
    });
  }

}
