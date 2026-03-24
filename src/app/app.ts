import { Component, signal } from '@angular/core';
import {LandingPage} from './landing-page/landing-page';
import {Recipe} from './schema';
import {RecipeDetails} from './recipe-details/recipe-details';

@Component({
  selector: 'app-root',
  imports: [LandingPage, RecipeDetails],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('my-chef-menu');

  selectedRecipe = signal<Recipe | null>(null);

  onRecipeSelect(recipe: Recipe | null) {
    this.selectedRecipe.set(recipe);
  }
}
