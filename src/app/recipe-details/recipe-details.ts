import {Component, input, OnInit, output, signal} from '@angular/core';
import {Recipe} from '../schema';

@Component({
  selector: 'app-recipe-details',
  imports: [],
  templateUrl: './recipe-details.html',
  styleUrl: './recipe-details.css',
})
export class RecipeDetails implements OnInit {
  recipe = input<Recipe>();
  recipeImages = signal<string[]>([]);
  recipeVideos = signal<string[]>([]);
  onRecipeSelect = output<Recipe | null>();

  async getFiles(fileNames: string[]): Promise<string[]> {
    console.log('Filenames: ', fileNames)
    const retrivedFileNames = [];
    for (const fileName of fileNames) {
      console.log('Filename: ', fileName)
      const opfsRoot = await navigator.storage.getDirectory();

      // 2. Request the specific file handle by name
      // By default, if the file doesn't exist, this throws an error
      const fileHandle = await opfsRoot.getFileHandle(fileName);

      // 3. Extract the actual File object
      const file = await fileHandle.getFile();
      retrivedFileNames.push(URL.createObjectURL(file))
    }

    return retrivedFileNames
  }

  async ngOnInit() {
    console.log('Recipes: ', this.recipe())
    this.recipeImages.set(await this.getFiles(this.recipe()!.images));
    this.recipeVideos.set(await this.getFiles(this.recipe()!.videos));
    console.log('Images: ', this.recipeImages())
  }
}
