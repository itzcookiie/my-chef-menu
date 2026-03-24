import {Component, input, output} from '@angular/core';
import {Recipe} from '../schema';

@Component({
  selector: 'app-recipe-list',
  imports: [],
  templateUrl: './recipe-list.html',
  styleUrl: './recipe-list.css',
})
export class RecipeList {
  recipes = input<Recipe[]>([])
  onRecipeSelect = output<Recipe | null>()
}
