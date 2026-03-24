import {Component, inject, output, signal, TemplateRef, WritableSignal} from '@angular/core';
import {Kitchen} from '../kitchen';
import {Recipe} from '../schema';
import {ReplaySubject} from 'rxjs';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ModalDismissReasons, NgbInputDatepicker, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {RecipeForm} from '../recipe-form/recipe-form';
import {RecipeList} from '../recipe-list/recipe-list';

@Component({
  selector: 'app-landing-page',
  imports: [ReactiveFormsModule, FormsModule, RecipeForm, RecipeList],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage {
  private modalService = inject(NgbModal);
  private kitchenService = inject(Kitchen);
  closeResult: WritableSignal<string> = signal('');
  recipes = signal<Recipe[]>([])
  onRecipeSelect = output<Recipe | null>();

  async onSubmit(recipes: Recipe[]) {
    await this.putRecipes(recipes)
  }

  async putRecipes(recipes: Recipe[]) {
    await this.kitchenService.putRecipes(recipes);
    this.recipes.set([...this.recipes(), ...recipes]);
    this.modalService.dismissAll();
  }

  open(content: TemplateRef<any>) {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' })
  }

  private getDismissReason(reason: any): string {
    switch (reason) {
      case ModalDismissReasons.ESC:
        return 'by pressing ESC';
      case ModalDismissReasons.BACKDROP_CLICK:
        return 'by clicking on a backdrop';
      default:
        return `with: ${reason}`;
    }
  }

  constructor() {
    this.kitchenService.getRecipes().then(recipes => this.recipes.set(recipes))
  }
}
